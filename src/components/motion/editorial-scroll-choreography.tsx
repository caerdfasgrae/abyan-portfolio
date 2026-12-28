"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Calm Tactile GSAP + ScrollTrigger editorial choreography wrapper.
 * - Keeps above-the-fold Hero completely still at opacity: 1 (zero LCP flash, zero parallax conflict).
 * - Uses gentle one-shot reveals (<= 14px travel) plus a smooth reading progress & timeline spine.
 * - Strictly honors prefers-reduced-motion and reverts cleanly via gsap.context().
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
      // Calm DOM-to-Canvas Hero entrance synced with morning Komorebi bloom (zero opacity:0 LCP flash)
      const heroItems = root.querySelectorAll<HTMLElement>("[data-hero-enter]");
      if (heroItems.length > 0) {
        gsap.from(heroItems, {
          y: 10,
          duration: 0.54,
          stagger: 0.055,
          ease: "power3.out",
          clearProps: "transform",
        });
      }

      const revealBlocks = root.querySelectorAll<HTMLElement>("[data-scroll-reveal]");
      revealBlocks.forEach((block) => {
        gsap.from(block, {
          y: 14,
          opacity: 0,
          duration: 0.52,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: block,
            start: "top 88%",
            once: true,
          },
        });
      });

      const staggerGroups = root.querySelectorAll<HTMLElement>("[data-stagger-group]");
      staggerGroups.forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>("[data-stagger-item]");
        if (items.length === 0) return;
        gsap.from(items, {
          y: 12,
          opacity: 0,
          duration: 0.46,
          stagger: 0.06,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: group,
            start: "top 86%",
            once: true,
          },
        });
      });

      const honorRank = root.querySelector<HTMLElement>("[data-honor-rank]");
      if (honorRank) {
        gsap.from(honorRank, {
          y: 12,
          opacity: 0,
          duration: 0.55,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: honorRank,
            start: "top 88%",
            once: true,
          },
        });
      }

      const camelliaRule = root.querySelector<HTMLElement>("[data-camellia-rule]");
      if (camelliaRule) {
        gsap.fromTo(
          camelliaRule,
          { scaleY: 0 },
          {
            scaleY: 1,
            duration: 0.65,
            ease: "power2.out",
            scrollTrigger: {
              trigger: camelliaRule,
              start: "top 88%",
              once: true,
            },
          },
        );
      }

      const timelineSpine = root.querySelector<HTMLElement>("[data-timeline-spine]");
      const timelineContainer = root.querySelector<HTMLElement>("[data-timeline-container]");
      if (timelineSpine && timelineContainer) {
        gsap.fromTo(
          timelineSpine,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: timelineContainer,
              start: "top 78%",
              end: "bottom 78%",
              scrub: 0.35,
            },
          },
        );
      }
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
