"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, MouseEvent } from "react";
import styles from "./site-nav.module.css";

const sections = [
  { id: "culture", label: "Culture" },
  { id: "careers", label: "Careers" },
] as const;

type SectionId = (typeof sections)[number]["id"];

type NavLinksProps = {
  activeSection: SectionId | null;
  onHome: boolean;
  onWork: boolean;
  onNavigate?: (event: MouseEvent<HTMLAnchorElement>) => void;
};

function NavLinks({ activeSection, onHome, onWork, onNavigate }: NavLinksProps) {
  return (
    <>
      <a href="/work" aria-current={onWork ? "page" : undefined} onClick={onNavigate}>Work</a>
      {sections.map(({ id, label }) => (
        <a
          key={id}
          href={`${onHome ? "" : "/"}#${id}`}
          aria-current={onHome && activeSection === id ? "location" : undefined}
          onClick={onNavigate}
        >
          {label}
        </a>
      ))}
      <a href="https://pdtpartners.com/contact" onClick={onNavigate}>Contact</a>
      <a
        className={styles.investor}
        href="https://investors.pdtpartners.com/"
        aria-label="Investor Login on the official PDT website"
        onClick={onNavigate}
      >
        Investor Login
      </a>
    </>
  );
}

export function SiteNav() {
  const pathname = usePathname();
  const onHome = pathname === "/";
  const onWork = pathname === "/work" || pathname === "/work/";
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const nav = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement>(null);

  useEffect(() => {
    const targets = sections.map(({ id }) => ({ id, element: document.getElementById(id) }));
    let frame = 0;

    function updateSection() {
      frame = 0;
      if (window.scrollY <= 0) {
        setActiveSection(null);
        return;
      }

      const visibleNavBottom = nav.current?.getBoundingClientRect().bottom ?? 0;
      const readingLine = Math.max(window.innerHeight * 0.24, visibleNavBottom + 24);
      let current: SectionId | null = null;

      for (const { id, element } of targets) {
        if (element && element.getBoundingClientRect().top <= readingLine) current = id;
      }

      const bottom = document.documentElement.scrollHeight - window.innerHeight;
      const careers = targets[targets.length - 1].element;
      if (careers && bottom > 0 && window.scrollY >= bottom - 1) current = "careers";
      setActiveSection(current);
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateSection);
    }

    function closeOnOutsidePress(event: PointerEvent) {
      const details = menu.current;
      if (details?.open && event.target instanceof Node && !details.contains(event.target)) {
        details.open = false;
      }
    }

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    window.addEventListener("hashchange", scheduleUpdate);
    document.addEventListener("pointerdown", closeOnOutsidePress);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("hashchange", scheduleUpdate);
      document.removeEventListener("pointerdown", closeOnOutsidePress);
    };
  }, [onHome]);

  function closeOnEscape(event: KeyboardEvent<HTMLDetailsElement>) {
    if (event.key !== "Escape" || !event.currentTarget.open) return;

    event.preventDefault();
    event.currentTarget.open = false;
    trigger.current?.focus();
  }

  function closeOnNavigation(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (menu.current) menu.current.open = false;
  }

  return (
    <div ref={nav} className={styles.navigation}>
      <nav className={styles.desktop} aria-label="Main navigation">
        <NavLinks activeSection={activeSection} onHome={onHome} onWork={onWork} />
      </nav>
      <details
        ref={menu}
        className={styles.mobile}
        onKeyDown={closeOnEscape}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
            event.currentTarget.open = false;
          }
        }}
      >
        <summary ref={trigger} className={styles.trigger}>
          Menu <span className={styles.menuIcon} aria-hidden="true" />
        </summary>
        <nav className={styles.panel} aria-label="Main navigation">
          <NavLinks activeSection={activeSection} onHome={onHome} onWork={onWork} onNavigate={closeOnNavigation} />
        </nav>
      </details>
    </div>
  );
}
