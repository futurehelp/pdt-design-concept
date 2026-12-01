"use client";

import { motion } from "motion/react";
import { useSyncExternalStore } from "react";
import type { ReactNode } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const preference = window.matchMedia(reducedMotionQuery);
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

function readReducedMotion() {
  return window.matchMedia(reducedMotionQuery).matches;
}

export function useSiteReducedMotion() {
  return useSyncExternalStore(subscribeToReducedMotion, readReducedMotion, () => true);
}

type RevealProps = {
  children: ReactNode;
  className?: string;
};

export function Reveal({ children, className }: RevealProps) {
  const prefersReducedMotion = useSiteReducedMotion();

  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={prefersReducedMotion ? undefined : { y: [4, 0] }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

type MotionLinkProps = RevealProps & {
  href: string;
};

export function MotionLink({ children, className, href }: MotionLinkProps) {
  const prefersReducedMotion = useSiteReducedMotion();

  return (
    <motion.a
      className={className}
      href={href}
      initial={false}
      whileHover={prefersReducedMotion ? undefined : { scale: 1.025 }}
      whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
    >
      {children}
    </motion.a>
  );
}
