"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n";
import type { DeskCameraPreset, DeskSceneCanvasProps } from "./desk-scene-canvas";

export type { DeskCameraPreset, DeskSceneCanvasProps };

const LOADER_COPY: Record<Locale, { label: string; sub: string; lite: string; resume: string; errTitle: string; errBody: string; stallTitle: string; stallBody: string }> = {
  en: {
    label: "Preparing Matcha & Rain Studio",
    sub: "Jakarta (WIB) — Saitama (JST)",
    lite: "Switch to Lite Mode",
    resume: "Resume (A4)",
    errTitle: "3D Studio Temporarily Unavailable",
    errBody: "WebGL encountered an unexpected error on this device. You can continue comfortably in Lite Mode or reach out directly below.",
    stallTitle: "3D Studio Taking Longer Than Expected",
    stallBody: "WebGL appears slow or blocked on this device. You can switch to Lite Mode or use the direct links below.",
  },
  id: {
    label: "Menyiapkan Studio Matcha & Rain",
    sub: "Jakarta (WIB) — Saitama (JST)",
    lite: "Pindah ke Mode Ringan",
    resume: "Resume (A4)",
    errTitle: "Studio 3D Sementara Tidak Tersedia",
    errBody: "WebGL mengalami kendala pada perangkat ini. Anda tetap dapat menjelajah melalui Mode Ringan atau menghubungi langsung di bawah.",
    stallTitle: "Studio 3D Memerlukan Waktu Lebih Lama",
    stallBody: "WebGL tampak lambat atau diblokir di perangkat ini. Anda dapat pindah ke Mode Ringan atau gunakan tautan langsung di bawah.",
  },
  ja: {
    label: "Matcha & Rain スタジオを準備中",
    sub: "Jakarta (WIB) — Saitama (JST)",
    lite: "ライトモードへ切替",
    resume: "レジュメ (A4)",
    errTitle: "3Dスタジオを一時的に表示できません",
    errBody: "この環境でWebGLエラーが発生しました。ライトモードまたは下の直接リンクからご覧いただけます。",
    stallTitle: "3Dスタジオの読み込みに時間がかかっています",
    stallBody: "この環境ではWebGLが低速または制限されている可能性があります。ライトモードや下のリンクをご利用ください。",
  },
};

function StudioFallbackPanel({ locale, title, body }: { locale: Locale; title: string; body: string }) {
  const copy = LOADER_COPY[locale];
  const linkCls =
    "inline-flex min-h-[40px] items-center rounded-full border border-[var(--desk-border)] px-3.5 font-mono text-[11px] text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] hover:text-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]";
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[var(--desk-bg)] px-6 text-center" role="alert">
      <h2 className="font-display text-2xl font-medium text-[var(--desk-ink)]">{title}</h2>
      <p className="mt-2 max-w-md text-sm text-[var(--desk-muted)]">{body}</p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <Link
          href={`/${locale}`}
          className="inline-flex min-h-[44px] items-center rounded-full bg-[var(--desk-matcha)] px-5 text-xs font-medium text-[var(--desk-on-matcha)] transition-opacity duration-150 hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
        >
          {copy.lite}
        </Link>
        <Link href={`/${locale}/resume`} className={linkCls}>{copy.resume}</Link>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <a href="mailto:abyannz2003@gmail.com" className={linkCls}>abyannz2003@gmail.com</a>
        <a href="https://github.com/caerdfasgrae" target="_blank" rel="noopener noreferrer" className={linkCls}>GitHub</a>
        <a href="https://linkedin.com/in/abyannandanaz" target="_blank" rel="noopener noreferrer" className={linkCls}>LinkedIn</a>
        <a href="/llms.txt" className={linkCls}>/llms.txt</a>
      </div>
    </div>
  );
}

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
        className="mt-6 inline-flex min-h-[40px] items-center rounded-full border border-[var(--desk-border)] px-4 font-mono text-[11px] text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] hover:text-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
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
      return <StudioFallbackPanel locale={this.props.locale} title={copy.errTitle} body={copy.errBody} />;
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
  const [stalled, setStalled] = useState(false);
  const reachedReadyRef = useRef(false);
  const readyTimerRef = useRef<number | null>(null);
  const copy = LOADER_COPY[props.locale];

  const handleProgress = useCallback((pct: number) => {
    setProgress((prev) => Math.max(prev, pct));
    props.onLoadProgress?.(pct);
    if (pct >= 100 && !reachedReadyRef.current) {
      reachedReadyRef.current = true;
      setStalled(false);
      readyTimerRef.current = window.setTimeout(() => setReady(true), 180);
    }
  }, [props]);

  useEffect(() => {
    const stallTimer = window.setTimeout(() => {
      if (!reachedReadyRef.current) {
        setStalled(true);
        props.onModeFallback?.(true);
      }
    }, 6000);
    return () => {
      window.clearTimeout(stallTimer);
      if (readyTimerRef.current !== null) window.clearTimeout(readyTimerRef.current);
    };
  }, [props]);

  return (
    <DeskWebGLErrorBoundary locale={props.locale}>
      <div className="relative h-full w-full">
        <DynamicDeskSceneCanvas {...props} onLoadProgress={handleProgress} />
        {stalled ? (
          <div className="absolute inset-0 z-30">
            <StudioFallbackPanel locale={props.locale} title={copy.stallTitle} body={copy.stallBody} />
          </div>
        ) : !ready ? (
          <div className="absolute inset-0 z-30">
            <PreloaderView locale={props.locale} progress={progress} />
          </div>
        ) : null}
      </div>
    </DeskWebGLErrorBoundary>
  );
}
