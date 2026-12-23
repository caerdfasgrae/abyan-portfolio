"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef } from "react";

gsap.registerPlugin(ScrollTrigger);

/**
 * Editorial GSAP + ScrollTrigger choreography wrapper.
 * - Keeps above-the-fold Hero crisp at opacity: 1 (zero LCP flash).
 * - Drives unmistakable scroll parallax, staggered section reveals, and reading progress.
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
      // Gentle scroll-exit parallax on Hero copy without hiding initial paint
      const heroCopy = root.querySelector<HTMLElement>("[data-hero-parallax]");
      const introSection = root.querySelector<HTMLElement>("#intro");
      if (heroCopy && introSection) {
        gsap.to(heroCopy, {
          y: -36,
          opacity: 0.72,
          ease: "none",
          scrollTrigger: {
            trigger: introSection,
            start: "top top",
            end: "bottom top",
            scrub: 0.5,
          },
        });
      }

      const revealBlocks = root.querySelectorAll<HTMLElement>("[data-scroll-reveal]");
      revealBlocks.forEach((block) => {
        gsap.from(block, {
          y: 28,
          opacity: 0,
          duration: 0.72,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: block,
            start: "top 85%",
            once: true,
          },
        });
      });

      const staggerGroups = root.querySelectorAll<HTMLElement>("[data-stagger-group]");
      staggerGroups.forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>("[data-stagger-item]");
        if (items.length === 0) return;
        gsap.from(items, {
          y: 24,
          opacity: 0,
          duration: 0.62,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: group,
            start: "top 84%",
            once: true,
          },
        });
      });

      const honorRank = root.querySelector<HTMLElement>("[data-honor-rank]");
      if (honorRank) {
        gsap.from(honorRank, {
          y: 26,
          scale: 0.9,
          opacity: 0,
          duration: 0.75,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: honorRank,
            start: "top 85%",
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
            duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: camelliaRule,
              start: "top 85%",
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
              start: "top 75%",
              end: "bottom 75%",
              scrub: 0.45,
            },
          },
        );
      }

      const stageVisuals = root.querySelectorAll<HTMLElement>("[data-stage-parallax]");
      stageVisuals.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 26, scale: 0.965 },
          {
            y: -26,
            scale: 1,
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
