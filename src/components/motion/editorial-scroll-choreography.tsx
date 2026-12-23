"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Editorial GSAP + ScrollTrigger choreography wrapper.
 * Strictly honors prefers-reduced-motion, animates GPU-only transform/opacity,
 * never scales from 0, and reverts cleanly via gsap.context() on unmount.
 */
export function EditorialScrollChoreography({
  children,
}: {
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const updateProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      document.documentElement.style.setProperty(
        "--scroll-progress",
        ratio.toFixed(4),
      );
    };

    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      return () => {
        window.removeEventListener("scroll", updateProgress);
        window.removeEventListener("resize", updateProgress);
        document.documentElement.style.removeProperty("--scroll-progress");
      };
    }

    const ctx = gsap.context(() => {
      const heroItems = root.querySelectorAll<HTMLElement>("[data-hero-reveal]");
      if (heroItems.length > 0) {
        gsap.from(heroItems, {
          y: 16,
          opacity: 0,
          duration: 0.56,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      const revealBlocks = root.querySelectorAll<HTMLElement>("[data-scroll-reveal]");
      revealBlocks.forEach((block) => {
        gsap.from(block, {
          y: 20,
          opacity: 0,
          duration: 0.62,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: block,
            start: "top 86%",
            once: true,
          },
        });
      });

      const stageVisuals = root.querySelectorAll<HTMLElement>("[data-stage-parallax]");
      stageVisuals.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 14 },
          {
            y: -14,
            ease: "none",
            scrollTrigger: {
              trigger: el,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.6,
            },
          },
        );
      });
    }, root);

    return () => {
      ctx.revert();
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      document.documentElement.style.removeProperty("--scroll-progress");
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
