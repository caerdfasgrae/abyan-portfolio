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

    const isCompactViewport = window.innerWidth < 768;

    const ctx = gsap.context(() => {
      // Calm DOM-to-Canvas Hero entrance synced with morning Komorebi bloom (zero opacity:0 LCP flash)
      const heroItems = root.querySelectorAll<HTMLElement>("[data-hero-enter]");
      if (heroItems.length > 0) {
        gsap.from(heroItems, {
          y: isCompactViewport ? 6 : 10,
          duration: isCompactViewport ? 0.36 : 0.5,
          stagger: 0.045,
          ease: "power3.out",
          clearProps: "transform",
        });
      }

      const revealBlocks = root.querySelectorAll<HTMLElement>("[data-scroll-reveal]");
      revealBlocks.forEach((block) => {
        gsap.from(block, {
          y: isCompactViewport ? 8 : 12,
          ...(isCompactViewport ? {} : { opacity: 0 }),
          duration: isCompactViewport ? 0.32 : 0.42,
          ease: "power2.out",
          clearProps: isCompactViewport ? "transform" : "transform,opacity",
          scrollTrigger: {
            trigger: block,
            start: "top 95%",
            once: true,
          },
        });
      });

      const staggerGroups = root.querySelectorAll<HTMLElement>("[data-stagger-group]");
      staggerGroups.forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>("[data-stagger-item]");
        if (items.length === 0) return;
        gsap.from(items, {
          y: isCompactViewport ? 8 : 12,
          ...(isCompactViewport ? {} : { opacity: 0 }),
          duration: isCompactViewport ? 0.32 : 0.42,
          stagger: 0.05,
          ease: "power2.out",
          clearProps: isCompactViewport ? "transform" : "transform,opacity",
          scrollTrigger: {
            trigger: group,
            start: "top 95%",
            once: true,
          },
        });
      });

      const honorRank = root.querySelector<HTMLElement>("[data-honor-rank]");
      if (honorRank) {
        gsap.from(honorRank, {
          y: isCompactViewport ? 8 : 12,
          ...(isCompactViewport ? {} : { opacity: 0 }),
          duration: isCompactViewport ? 0.34 : 0.46,
          ease: "power2.out",
          clearProps: isCompactViewport ? "transform" : "transform,opacity",
          scrollTrigger: {
            trigger: honorRank,
            start: "top 95%",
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
            duration: 0.55,
            ease: "power2.out",
            scrollTrigger: {
              trigger: camelliaRule,
              start: "top 95%",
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

    const handleRefresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", handleRefresh, { once: true });
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) ScrollTrigger.refresh();
    }).catch(() => {});

    return () => {
      cancelled = true;
      window.removeEventListener("load", handleRefresh);
      ctx.revert();
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
      document.documentElement.style.removeProperty("--scroll-progress");
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}
