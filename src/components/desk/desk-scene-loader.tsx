"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, type ReactNode, useCallback, useEffect, useState } from "react";
import type { Locale } from "@/i18n";
import type { DeskCameraPreset, DeskSceneCanvasProps } from "./desk-scene-canvas";

export type { DeskCameraPreset, DeskSceneCanvasProps };

const LOADER_COPY: Record<Locale, { label: string; sub: string; lite: string; errTitle: string; errBody: string }> = {
  en: {
    label: "Preparing Matcha & Rain Studio",
    sub: "Jakarta (WIB) — Saitama (JST)",
    lite: "Switch to Lite Mode",
    errTitle: "3D Studio Temporarily Unavailable",
    errBody: "WebGL encountered an unexpected error on this device. You can continue comfortably in Lite Mode.",
  },
  id: {
    label: "Menyiapkan Studio Matcha & Rain",
    sub: "Jakarta (WIB) — Saitama (JST)",
    lite: "Pindah ke Mode Ringan",
    errTitle: "Studio 3D Sementara Tidak Tersedia",
    errBody: "WebGL mengalami kendala pada perangkat ini. Anda tetap dapat menjelajah melalui Mode Ringan.",
  },
  ja: {
    label: "Matcha & Rain スタジオを準備中",
    sub: "Jakarta (WIB) — Saitama (JST)",
    lite: "ライトモードへ切替",
    errTitle: "3Dスタジオを一時的に表示できません",
    errBody: "この環境でWebGLエラーが発生しました。ライトモードから全作品をご覧いただけます。",
  },
};

function PreloaderView({ locale, progress }: { locale: Locale; progress: number }) {
  const copy = LOADER_COPY[locale];
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center bg-[var(--desk-bg)] px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--desk-muted)]">{copy.label}</p>
      <p className="mt-2 font-mono text-3xl font-light font-tabular text-[var(--desk-ink)]">{clamped}%</p>
      <div className="mt-4 h-[1px] w-48 overflow-hidden bg-[var(--desk-border)]" aria-hidden="true">
        <div
          className="h-full bg-[var(--desk-matcha)] transition-transform duration-300 ease-out"
          style={{ transform: `scaleX(${clamped / 100})`, transformOrigin: "left" }}
        />
      </div>
      <p className="mt-3 font-mono text-[11px] text-[var(--desk-muted)]">{copy.sub}</p>
      <Link
        href={`/${locale}`}
        className="mt-6 inline-flex min-h-[40px] items-center rounded-full border border-[var(--desk-border)] px-4 font-mono text-[11px] text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] hover:text-[var(--desk-matcha)]"
      >
        {copy.lite}
      </Link>
    </div>
  );
}

class DeskWebGLErrorBoundary extends Component<{ locale: Locale; children: ReactNode }, { hasError: boolean }> {
  constructor(props: { locale: Locale; children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      const copy = LOADER_COPY[this.props.locale];
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--desk-bg)] px-6 text-center" role="alert">
          <h2 className="font-display text-2xl font-medium text-[var(--desk-ink)]">{copy.errTitle}</h2>
          <p className="mt-2 max-w-md text-sm text-[var(--desk-muted)]">{copy.errBody}</p>
          <Link
            href={`/${this.props.locale}`}
            className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-[var(--desk-matcha)] px-5 text-xs font-medium text-[var(--desk-on-matcha)]"
          >
            {copy.lite}
          </Link>
        </div>
      );
    }
    return this.props.children;
  }
}

const DynamicDeskSceneCanvas = dynamic<DeskSceneCanvasProps>(
  () => import("./desk-scene-canvas").then((mod) => mod.DeskSceneCanvas),
  { ssr: false },
);

export function DeskSceneLoader(props: DeskSceneCanvasProps) {
  const [progress, setProgress] = useState(12);
  const [ready, setReady] = useState(false);

  const handleProgress = useCallback((pct: number) => {
    setProgress((prev) => Math.max(prev, pct));
    props.onLoadProgress?.(pct);
    if (pct >= 100) {
      window.setTimeout(() => setReady(true), 180);
    }
  }, [props]);

  useEffect(() => {
    const fallbackTimer = window.setTimeout(() => setReady(true), 6000);
    return () => window.clearTimeout(fallbackTimer);
  }, []);

  return (
    <DeskWebGLErrorBoundary locale={props.locale}>
      <div className="relative h-full w-full">
        <DynamicDeskSceneCanvas {...props} onLoadProgress={handleProgress} />
        {!ready ? (
          <div className="absolute inset-0 z-30">
            <PreloaderView locale={props.locale} progress={progress} />
          </div>
        ) : null}
      </div>
    </DeskWebGLErrorBoundary>
  );
}
