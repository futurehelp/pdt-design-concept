"use client";

import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { useSiteReducedMotion } from "./motion-details";
import styles from "./hero-gallery.module.css";

const photos = [
  { src: "/people.webp", caption: "A conversation at work", position: "conversation" },
  { src: "/collaboration.webp", caption: "Working through an idea together", position: "collaboration" },
  { src: "/research-team.webp", caption: "Research in progress", position: "research" },
] as const;

const rotationDelay = 6400;
const swipeDistance = 48;

type SlideSelection = {
  index: number;
  previousIndex: number | null;
  queuedIndex: number | null;
  manual: boolean;
};

export function HeroGallery() {
  const reducedMotion = useSiteReducedMotion();
  const backdrop = useRef<HTMLDivElement>(null);
  const [enhanced, setEnhanced] = useState(false);
  const [readySlides, setReadySlides] = useState([0]);
  const [selection, setSelection] = useState<SlideSelection>({
    index: 0,
    previousIndex: null,
    queuedIndex: null,
    manual: false,
  });
  const [rotationEnabled, setRotationEnabled] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [heroVisible, setHeroVisible] = useState(true);

  const currentIndex = readySlides.includes(selection.index) ? selection.index : (readySlides[0] ?? 0);
  const currentPhoto = photos[currentIndex];
  const previousIndex = reducedMotion ? null : selection.previousIndex;
  const slideNumber = readySlides.indexOf(currentIndex) + 1;
  const canNavigate = readySlides.length > 1;
  const canRotate = canNavigate && !reducedMotion;
  const rotating = canRotate && rotationEnabled && !hovered && documentVisible && heroVisible;

  useEffect(() => {
    setEnhanced(true);
    const updateVisibility = () => setDocumentVisible(document.visibilityState === "visible");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    let mounted = true;
    const preload = photos.slice(1).map((photo, offset) => {
      const image = new Image();
      image.fetchPriority = "low";
      image.src = photo.src;
      void image.decode().then(() => {
        if (mounted) setReadySlides((ready) => [...ready, offset + 1].sort((a, b) => a - b));
      }, () => {});
      return image;
    });
    return () => {
      mounted = false;
      // Retain the images until the effect is cleaned up so they can finish decoding.
      preload.length = 0;
    };
  }, []);

  useEffect(() => {
    if (!reducedMotion) return;
    setSelection((current) => current.previousIndex === null ? current : {
      index: current.queuedIndex ?? current.index,
      previousIndex: null,
      queuedIndex: null,
      manual: current.queuedIndex !== null || current.manual,
    });
  }, [reducedMotion]);

  function markFailed(index: number) {
    setReadySlides((ready) => ready.filter((readyIndex) => readyIndex !== index));
    setSelection((current) => {
      if (current.index === index) {
        const fallback = current.previousIndex ?? readySlides.find((readyIndex) => readyIndex !== index);
        return { index: fallback ?? 0, previousIndex: null, queuedIndex: null, manual: false };
      }
      if (current.previousIndex === index) {
        return { ...current, previousIndex: null, queuedIndex: null };
      }
      if (current.queuedIndex === index) return { ...current, queuedIndex: null };
      return current;
    });
  }

  const move = useCallback((direction: -1 | 1, manual = true) => {
    if (readySlides.length < 2) return;

    if (manual) setRotationEnabled(false);
    setSelection((current) => {
      const position = Math.max(0, readySlides.indexOf(current.queuedIndex ?? current.index));
      const nextPosition = (position + direction + readySlides.length) % readySlides.length;
      const index = readySlides[nextPosition];
      if (current.previousIndex !== null && !reducedMotion) {
        return { ...current, queuedIndex: index };
      }
      return {
        index,
        previousIndex: reducedMotion ? null : readySlides[position],
        queuedIndex: null,
        manual,
      };
    });
  }, [readySlides, reducedMotion]);

  function finishTransition(index: number) {
    setSelection((current) => {
      if (current.index !== index || current.previousIndex === null) return current;
      const queued = current.queuedIndex;
      if (queued !== null && queued !== index && readySlides.includes(queued)) {
        return { index: queued, previousIndex: index, queuedIndex: null, manual: true };
      }
      return { ...current, previousIndex: null, queuedIndex: null };
    });
  }

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => move(1, false), rotationDelay);
    return () => window.clearTimeout(timer);
  }, [currentIndex, move, rotating]);

  useEffect(() => {
    const hero = backdrop.current?.parentElement;
    if (!hero) return;

    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => setHeroVisible(entry.intersectionRatio >= 0.2), {
      threshold: 0.2,
    });
    observer?.observe(hero);

    const pauseForKeyboardFocus = () => {
      const focusedElement = document.activeElement;
      if (focusedElement instanceof HTMLElement && hero.contains(focusedElement) && focusedElement.matches(":focus-visible")) {
        setRotationEnabled(false);
      }
    };
    pauseForKeyboardFocus();
    hero.addEventListener("focusin", pauseForKeyboardFocus);
    return () => {
      observer?.disconnect();
      hero.removeEventListener("focusin", pauseForKeyboardFocus);
    };
  }, []);

  useEffect(() => {
    const hero = backdrop.current?.parentElement;
    if (!hero) return;

    let start: { pointerId: number; x: number; y: number } | null = null;
    const startSwipe = (event: PointerEvent) => {
      if (event.pointerType !== "touch" || !event.isPrimary) return;
      if (event.target instanceof Element && event.target.closest("a, button")) return;
      start = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    };
    const finishSwipe = (event: PointerEvent) => {
      if (!start || start.pointerId !== event.pointerId) return;
      const horizontal = event.clientX - start.x;
      const vertical = event.clientY - start.y;
      start = null;
      if (Math.abs(horizontal) >= swipeDistance && Math.abs(horizontal) > Math.abs(vertical) * 1.4) {
        move(horizontal < 0 ? 1 : -1);
      }
    };
    const cancelSwipe = (event: PointerEvent) => {
      if (start?.pointerId === event.pointerId) start = null;
    };

    hero.addEventListener("pointerdown", startSwipe);
    hero.addEventListener("pointerup", finishSwipe);
    hero.addEventListener("pointercancel", cancelSwipe);
    return () => {
      hero.removeEventListener("pointerdown", startSwipe);
      hero.removeEventListener("pointerup", finishSwipe);
      hero.removeEventListener("pointercancel", cancelSwipe);
    };
  }, [move]);

  function handleKeyDown(event: ReactKeyboardEvent<HTMLButtonElement>) {
    if (!canNavigate || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }

  function toggleRotation() {
    if (!canRotate) return;
    setRotationEnabled(!rotationEnabled);
  }

  return (
    <>
      <div className={styles.backdrop} ref={backdrop} aria-hidden="true">
        {previousIndex !== null && (
          <img
            className={`${styles.image} ${styles[photos[previousIndex].position]}`}
            data-layer="previous"
            src={photos[previousIndex].src}
            alt=""
            draggable={false}
            onError={() => markFailed(previousIndex)}
          />
        )}
        <motion.img
          key={currentPhoto.src}
          className={`${styles.image} ${styles[currentPhoto.position]}`}
          data-layer="current"
          src={currentPhoto.src}
          alt=""
          fetchPriority={currentIndex === 0 ? "high" : undefined}
          draggable={false}
          initial={previousIndex === null ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: reducedMotion ? 0 : 1.35, ease: [0.35, 0, 0.25, 1] }}
          onAnimationComplete={() => finishTransition(currentIndex)}
          onError={() => markFailed(currentIndex)}
        />
      </div>
      {enhanced && canRotate && (
        <button
          className={styles.control}
          type="button"
          aria-label={rotationEnabled ? "Pause gallery rotation" : "Play gallery rotation"}
          aria-keyshortcuts="ArrowLeft ArrowRight"
          onClick={toggleRotation}
          onKeyDown={handleKeyDown}
          onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
          onPointerLeave={(event) => { if (event.pointerType === "mouse") setHovered(false); }}
        >
          <span className={rotationEnabled ? styles.pause : styles.play} aria-hidden="true" />
        </button>
      )}
      {enhanced && canNavigate && (
        <span className={styles.announcement} role="status" aria-atomic="true">
          {selection.manual ? `Photo ${slideNumber} of ${readySlides.length}. ${currentPhoto.caption}.` : ""}
        </span>
      )}
    </>
  );
}
