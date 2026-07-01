"use client";

import { useEffect } from "react";

/**
 * Adds scroll-triggered reveal animations to any element tagged with the
 * `reveal` class, and toggles a `nav-scrolled` class on the landing nav once
 * the user scrolls past the hero. Pure side-effect component — renders nothing.
 */
export default function ScrollReveal() {
  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const els = Array.from(
      document.querySelectorAll<HTMLElement>(".reveal")
    );

    // If the user prefers reduced motion, just show everything immediately.
    if (reduceMotion) {
      els.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
      );
      els.forEach((el) => observer.observe(el));

      // Solidify the nav after scrolling past the hero.
      const nav = document.querySelector<HTMLElement>(".landing-nav");
      const onScroll = () => {
        if (!nav) return;
        nav.classList.toggle("nav-scrolled", window.scrollY > 60);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });

      return () => {
        observer.disconnect();
        window.removeEventListener("scroll", onScroll);
      };
    }
  }, []);

  return null;
}
