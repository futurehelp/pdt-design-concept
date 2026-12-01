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

const rotationDelay = 7600;
const swipeDistance = 48;

type SlideSelection = {
  index: number;
  previousIndex: number | null;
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
    manual: false,
  });
  const [rotationEnabled, setRotationEnabled] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);
  const [heroVisible, setHeroVisible] = useState(true);

  const currentIndex = readySlides.includes(selection.index) ? selection.index : (readySlides[0] ?? 0);
  const currentPhoto = photos[currentIndex];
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

  const markReady = useCallback((index: number) => {
    setReadySlides((ready) => ready.includes(index) ? ready : [...ready, index].sort((a, b) => a - b));
  }, []);

  function markFailed(index: number) {
    setReadySlides((ready) => ready.filter((readyIndex) => readyIndex !== index));
  }

  const move = useCallback((direction: -1 | 1, manual = true) => {
    if (readySlides.length < 2) return;

    if (manual) setRotationEnabled(false);
    setSelection(({ index }) => {
      const position = Math.max(0, readySlides.indexOf(index));
      const nextPosition = (position + direction + readySlides.length) % readySlides.length;
      return { index: readySlides[nextPosition], previousIndex: readySlides[position], manual };
    });
  }, [readySlides]);

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => move(1, false), rotationDelay);
    return () => window.clearTimeout(timer);
  }, [currentIndex, move, rotating]);

  useEffect(() => {
    const hero = backdrop.current?.parentElement;
    if (!hero) return;

    const observer = new IntersectionObserver(([entry]) => setHeroVisible(entry.intersectionRatio >= 0.2), {
      threshold: 0.2,
    });
    observer.observe(hero);

    const pauseForKeyboardFocus = () => {
      const focusedElement = document.activeElement;
      if (focusedElement instanceof HTMLElement && hero.contains(focusedElement) && focusedElement.matches(":focus-visible")) {
        setRotationEnabled(false);
      }
    };
    const pauseForHover = (event: PointerEvent) => {
      if (event.pointerType === "mouse") setHovered(true);
    };
    const resumeAfterHover = (event: PointerEvent) => {
      if (event.pointerType === "mouse") setHovered(false);
    };

    pauseForKeyboardFocus();
    hero.addEventListener("focusin", pauseForKeyboardFocus);
    hero.addEventListener("pointerenter", pauseForHover);
    hero.addEventListener("pointerleave", resumeAfterHover);
    return () => {
      observer.disconnect();
      hero.removeEventListener("focusin", pauseForKeyboardFocus);
      hero.removeEventListener("pointerenter", pauseForHover);
      hero.removeEventListener("pointerleave", resumeAfterHover);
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

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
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
        {photos.slice(0, enhanced ? photos.length : 1).map((photo, index) => {
          const active = index === currentIndex;
          const previous = index === selection.previousIndex;
          const duration = reducedMotion ? 0 : 0.68;
          return (
            <motion.img
              key={photo.src}
              className={`${styles.image} ${styles[photo.position]}`}
              data-layer={active ? "current" : previous ? "previous" : undefined}
              src={photo.src}
              alt=""
              fetchPriority={index === 0 ? "high" : "low"}
              decoding={index === 0 ? "auto" : "async"}
              draggable={false}
              initial={false}
              animate={{ opacity: active ? 1 : 0 }}
              transition={{ duration: active ? duration : 0, delay: previous ? duration : 0, ease: "easeOut" }}
              onLoad={() => markReady(index)}
              onError={() => markFailed(index)}
            />
          );
        })}
      </div>
      {enhanced && canNavigate && (
        <div
          className={styles.controls}
          role="group"
          aria-roledescription="carousel"
          aria-label="Workplace photography"
          onKeyDown={handleKeyDown}
        >
          <button
            className={styles.control}
            type="button"
            aria-label={canRotate
              ? rotationEnabled ? "Pause gallery rotation" : "Play gallery rotation"
              : "Gallery rotation disabled by reduced motion"}
            disabled={!canRotate}
            onClick={toggleRotation}
          >
            <span className={canRotate && rotationEnabled ? styles.pause : styles.play} aria-hidden="true" />
          </button>
          <div className={styles.caption} aria-live="off">
            <span className={styles.count}>{slideNumber} / {readySlides.length}</span>
            <span>{currentPhoto.caption}</span>
          </div>
          <button className={styles.control} type="button" aria-label="Previous photo" onClick={() => move(-1)}>
            <span className={`${styles.chevron} ${styles.previous}`} aria-hidden="true" />
          </button>
          <button className={styles.control} type="button" aria-label="Next photo" onClick={() => move(1)}>
            <span className={styles.chevron} aria-hidden="true" />
          </button>
          <span className={styles.announcement} role="status" aria-atomic="true">
            {selection.manual ? `Photo ${slideNumber} of ${readySlides.length}. ${currentPhoto.caption}.` : ""}
          </span>
        </div>
      )}
    </>
  );
}
