/// <reference types="@webgpu/types" />

"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./signal-lab.module.css";

const sampleCount = 96;
const sampleLimit = 1.2;
const windows = [3, 7, 15] as const;
const tickValues = [1, 0.5, 0, -0.5, -1];
const rawColor = [0.38, 0.46, 0.53];
const smoothColor = [0.12, 0.25, 0.37];

type SampleWindow = (typeof windows)[number];

let noiseSeed = 741;
const rawSamples = Array.from({ length: sampleCount }, (_, sample) => {
  noiseSeed = (Math.imul(1664525, noiseSeed) + 1013904223) >>> 0;
  const noise = (noiseSeed / 4294967296 - 0.5) * 0.62;
  return (
    0.61 * Math.sin(sample * 0.125 - 0.8) +
    0.21 * Math.sin(sample * 0.287 + 1) +
    0.1 * Math.cos(sample * 0.053) +
    noise
  );
});

function averageStep(samples: readonly number[]) {
  const movement = samples.slice(1).reduce((sum, value, index) => (
    sum + Math.abs(value - samples[index])
  ), 0);
  return movement / (samples.length - 1);
}

function smoothSamples(window: SampleWindow) {
  const radius = Math.floor(window / 2);
  return rawSamples.map((_, index) => {
    const nearby = rawSamples.slice(Math.max(0, index - radius), index + radius + 1);
    return nearby.reduce((sum, value) => sum + value, 0) / nearby.length;
  });
}

function plotY(value: number) {
  return (1 - value / sampleLimit) / 2;
}

function polyline(samples: readonly number[]) {
  return samples.map((sample, index) => (
    `${(100 * index / (samples.length - 1)).toFixed(3)},${(100 * plotY(sample)).toFixed(3)}`
  )).join(" ");
}

const rawPoints = polyline(rawSamples);
const rawStep = averageStep(rawSamples);
const smoothedSamples = {
  3: smoothSamples(3),
  7: smoothSamples(7),
  15: smoothSamples(15),
};

const shaderSource = /* wgsl */ `
  struct VertexOutput {
    @builtin(position) position: vec4<f32>,
    @location(0) color: vec3<f32>,
    @location(1) edge: f32,
  };

  @vertex
  fn vertexMain(
    @location(0) point: vec2<f32>,
    @location(1) color: vec3<f32>,
    @location(2) edge: f32,
  ) -> VertexOutput {
    return VertexOutput(vec4<f32>(point, 0.0, 1.0), color, edge);
  }

  @fragment
  fn fragmentMain(fragment: VertexOutput) -> @location(0) vec4<f32> {
    let coverage = 1.0 - smoothstep(0.55, 1.0, abs(fragment.edge));
    return vec4<f32>(fragment.color * coverage, coverage);
  }
`;

const vertexStride = 6;
const verticesPerLine = sampleCount * 2;

function writeLine(
  vertices: Float32Array,
  offset: number,
  samples: readonly number[],
  width: number,
  height: number,
  radius: number,
  color: readonly number[],
) {
  const stepX = width / (samples.length - 1);

  // Each point is two vertices forming a strip of constant screen-space width.
  samples.forEach((value, index) => {
    const before = Math.max(0, index - 1);
    const after = Math.min(samples.length - 1, index + 1);
    const tangentX = (after - before) * stepX;
    const tangentY = (plotY(samples[after]) - plotY(samples[before])) * height;
    const tangentLength = Math.hypot(tangentX, tangentY);
    const normalX = -tangentY * radius / tangentLength;
    const normalY = tangentX * radius / tangentLength;
    const x = index * stepX;
    const y = plotY(value) * height;

    for (const side of [-1, 1]) {
      vertices.set([
        (x + side * normalX) / width * 2 - 1,
        1 - (y + side * normalY) / height * 2,
        ...color,
        side,
      ], offset);
      offset += vertexStride;
    }
  });
}

async function createGpuChart(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  onFailure: () => void,
) {
  const gpu = navigator.gpu;
  if (!gpu) return null;

  const adapter = await gpu.requestAdapter({ powerPreference: "low-power" });
  if (!adapter || signal.aborted) return null;

  const device = await adapter.requestDevice();
  let context: GPUCanvasContext | null = null;
  let buffer: GPUBuffer | null = null;
  let configured = false;
  let disposed = false;

  function dispose() {
    if (disposed) return;
    disposed = true;
    device.removeEventListener("uncapturederror", handleGpuError);
    if (configured) context?.unconfigure();
    buffer?.destroy();
    device.destroy();
  }

  function handleGpuError(event: GPUUncapturedErrorEvent) {
    event.preventDefault();
    onFailure();
  }

  try {
    if (signal.aborted) {
      dispose();
      return null;
    }

    const format = gpu.getPreferredCanvasFormat();
    const shader = device.createShaderModule({ code: shaderSource });
    const blend: GPUBlendComponent = { srcFactor: "one", dstFactor: "one-minus-src-alpha" };
    const pipeline = await device.createRenderPipelineAsync({
      layout: "auto",
      primitive: { topology: "triangle-strip" },
      vertex: {
        module: shader,
        entryPoint: "vertexMain",
        buffers: [{
          arrayStride: vertexStride * Float32Array.BYTES_PER_ELEMENT,
          attributes: [
            { shaderLocation: 0, offset: 0, format: "float32x2" },
            { shaderLocation: 1, offset: 8, format: "float32x3" },
            { shaderLocation: 2, offset: 20, format: "float32" },
          ],
        }],
      },
      fragment: {
        module: shader,
        entryPoint: "fragmentMain",
        targets: [{ format, blend: { color: blend, alpha: blend } }],
      },
    });

    if (signal.aborted) {
      dispose();
      return null;
    }

    const surface = canvas.getContext("webgpu");
    if (!surface) {
      dispose();
      return null;
    }

    context = surface;
    surface.configure({ device, format, alphaMode: "premultiplied" });
    configured = true;

    const vertices = new Float32Array(verticesPerLine * 2 * vertexStride);
    const vertexBuffer = device.createBuffer({
      size: vertices.byteLength,
      usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
    });
    buffer = vertexBuffer;

    device.addEventListener("uncapturederror", handleGpuError);
    void device.lost.then(() => {
      if (!disposed) onFailure();
    });

    return {
      dispose,
      firstFrame: () => device.queue.onSubmittedWorkDone(),
      draw(samples: readonly number[]) {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width || !height) return false;

        const scale = Math.min(
          window.devicePixelRatio || 1,
          2,
          device.limits.maxTextureDimension2D / Math.max(width, height),
        );
        const pixelWidth = Math.max(1, Math.round(width * scale));
        const pixelHeight = Math.max(1, Math.round(height * scale));
        if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
        if (canvas.height !== pixelHeight) canvas.height = pixelHeight;

        writeLine(vertices, 0, rawSamples, width, height, 0.95, rawColor);
        writeLine(vertices, verticesPerLine * vertexStride, samples, width, height, 1.8, smoothColor);
        device.queue.writeBuffer(vertexBuffer, 0, vertices);

        const encoder = device.createCommandEncoder();
        const pass = encoder.beginRenderPass({
          colorAttachments: [{
            view: surface.getCurrentTexture().createView(),
            clearValue: { r: 0, g: 0, b: 0, a: 0 },
            loadOp: "clear",
            storeOp: "store",
          }],
        });
        pass.setPipeline(pipeline);
        pass.setVertexBuffer(0, vertexBuffer);
        pass.draw(verticesPerLine);
        pass.draw(verticesPerLine, 1, verticesPerLine);
        pass.end();
        device.queue.submit([encoder.finish()]);
        return true;
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}

function useGpuChart(samples: readonly number[]) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const currentSamples = useRef(samples);
  const requestDraw = useRef<(() => void) | null>(null);
  const [gpuActive, setGpuActive] = useState(false);

  useEffect(() => {
    currentSamples.current = samples;
    requestDraw.current?.();
  }, [samples]);

  useEffect(() => {
    const element = canvas.current;
    if (!element || !navigator.gpu || window.matchMedia("(forced-colors: active)").matches) return;

    const controller = new AbortController();
    let chart: Awaited<ReturnType<typeof createGpuChart>> = null;
    let observer: ResizeObserver | undefined;
    let frame: number | undefined;
    let submitted = false;

    function cleanup() {
      controller.abort();
      observer?.disconnect();
      window.removeEventListener("resize", scheduleDraw);
      if (frame !== undefined) cancelAnimationFrame(frame);
      requestDraw.current = null;
      chart?.dispose();
    }

    function fallback() {
      if (controller.signal.aborted) return;
      cleanup();
      setGpuActive(false);
    }

    function scheduleDraw() {
      if (frame !== undefined || controller.signal.aborted) return;
      frame = requestAnimationFrame(() => {
        frame = undefined;
        try {
          if (!chart?.draw(currentSamples.current) || submitted) return;
          submitted = true;
          void chart.firstFrame().then(() => {
            if (!controller.signal.aborted) setGpuActive(true);
          }).catch(fallback);
        } catch {
          fallback();
        }
      });
    }

    void createGpuChart(element, controller.signal, fallback).then((renderer) => {
      if (controller.signal.aborted) {
        renderer?.dispose();
        return;
      }
      if (!renderer) return;

      chart = renderer;
      requestDraw.current = scheduleDraw;
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(scheduleDraw);
        observer.observe(element);
      }
      window.addEventListener("resize", scheduleDraw);
      scheduleDraw();
    }).catch(fallback);

    return cleanup;
  }, []);

  return { canvas, gpuActive };
}

export default function SignalLab() {
  const id = useId();
  const [controlsReady, setControlsReady] = useState(false);
  const [sampleWindow, setSampleWindow] = useState<SampleWindow>(7);
  const samples = smoothedSamples[sampleWindow];
  const { canvas, gpuActive } = useGpuChart(samples);
  const reduction = Math.round(100 * (1 - averageStep(samples) / rawStep));

  useEffect(() => setControlsReady(true), []);

  return (
    <article className={styles.lab} aria-labelledby={`${id}-title`}>
      <div className={styles.header}>
        <div>
          <h2 id={`${id}-title`} className={styles.title}>Signal Lab</h2>
          <p className={styles.description} id={`${id}-description`}>
            Explore how a moving average changes a synthetic signal. A wider window softens spikes and makes gradual changes easier to see.
          </p>
        </div>
        <fieldset className={styles.controls} aria-describedby={`${id}-description`} disabled={!controlsReady}>
          <legend>Smoothing window</legend>
          <div className={styles.choices}>
            {windows.map((size) => (
              <label className={styles.choice} key={size}>
                <input
                  type="radio"
                  name={`${id}-window`}
                  checked={size === sampleWindow}
                  onChange={() => setSampleWindow(size)}
                />
                <span>{size} samples</span>
              </label>
            ))}
          </div>
          <noscript><p className={styles.description}>The chart shows the 7-sample average. Enable JavaScript to change the window.</p></noscript>
        </fieldset>
      </div>

      <figure className={styles.figure} aria-describedby={`${id}-summary`}>
        <div className={styles.graph} aria-hidden="true">
          <span className={styles.axisTitle}>Normalized value</span>
          <div className={styles.tickLabels}>
            {tickValues.map((value) => (
              <span key={value} style={{ top: `${100 * plotY(value)}%` }}>
                {value < 0 ? `−${Math.abs(value)}` : value}
              </span>
            ))}
          </div>
          <div className={styles.plot}>
            <svg className={styles.plotLayer} viewBox="0 0 100 100" preserveAspectRatio="none">
              {tickValues.map((value) => (
                <line
                  className={value === 0 ? styles.baseline : styles.gridline}
                  key={value}
                  x1="0"
                  x2="100"
                  y1={100 * plotY(value)}
                  y2={100 * plotY(value)}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
            <svg
              className={`${styles.plotLayer} ${styles.svgPlot}`}
              data-gpu-active={gpuActive}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <polyline className={styles.rawLine} points={rawPoints} vectorEffect="non-scaling-stroke" />
              <polyline className={styles.smoothLine} points={polyline(samples)} vectorEffect="non-scaling-stroke" />
            </svg>
            <canvas className={`${styles.plotLayer} ${styles.canvasPlot}`} data-gpu-active={gpuActive} ref={canvas} />
          </div>
          <div className={styles.sampleLabels}>
            <span>Sample 1</span>
            <span>Sample {sampleCount}</span>
          </div>
        </div>
        <figcaption className={styles.caption}>
          <ul className={styles.legend}>
            <li><span className={styles.rawSwatch} aria-hidden="true" />Raw signal</li>
            <li><span className={styles.smoothSwatch} aria-hidden="true" />Moving average</li>
          </ul>
          <p className={styles.summary} id={`${id}-summary`} aria-live="polite" aria-atomic="true">
            The {sampleWindow}-sample average has <strong>{reduction}% less</strong> point-to-point variation than the raw signal.
          </p>
        </figcaption>
      </figure>
    </article>
  );
}
