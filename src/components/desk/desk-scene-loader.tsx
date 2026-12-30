"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Component, type ReactNode, useCallback, useEffect, useRef, useState } from "react";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import type { Locale } from "@/i18n";
import type { DeskCameraPreset, DeskSceneCanvasProps } from "./desk-scene-canvas";

export type { DeskCameraPreset, DeskSceneCanvasProps };

const LOADER_COPY: Record<Locale, { label: string; sub: string; lite: string; resume: string; errTitle: string; errBody: string; stallTitle: string; stallBody: string }> = {
  en: {
    label: "Loading 3D Portfolio Desk",
    sub: "Software Engineer · Interactive Studio",
    lite: "Switch to Lite Mode",
    resume: "Resume (A4)",
    errTitle: "3D Desk Temporarily Unavailable",
    errBody: "WebGL hit an unexpected error on this device. You can keep browsing in Lite Mode or reach out below.",
    stallTitle: "3D Desk Is Taking Longer Than Expected",
    stallBody: "WebGL looks slow or blocked on this device. You can switch to Lite Mode or use the direct links below.",
  },
  id: {
    label: "Menyiapkan Meja Portofolio 3D",
    sub: "Software Engineer · Studio Interaktif",
    lite: "Pindah ke Mode Ringan",
    resume: "CV (A4)",
    errTitle: "Meja 3D Sementara Tidak Bisa Dibuka",
    errBody: "WebGL mengalami kendala di perangkat ini. Kamu tetap bisa lanjut lewat Mode Ringan atau hubungi langsung di bawah.",
    stallTitle: "Meja 3D Memerlukan Waktu Lebih Lama",
    stallBody: "WebGL terasa lambat atau diblokir di perangkat ini. Kamu bisa pindah ke Mode Ringan atau pakai tautan langsung di bawah.",
  },
  ja: {
    label: "3Dポートフォリオデスクを準備中",
    sub: "ソフトウェアエンジニア · 3Dスタジオ",
    lite: "ライトモードへ切替",
    resume: "履歴書 (A4)",
    errTitle: "3Dデスクを一時的に表示できません",
    errBody: "この環境でWebGLエラーが発生しました。ライトモードまたは下の直接リンクからご覧いただけます。",
    stallTitle: "3Dデスクの読み込みに時間がかかっています",
    stallBody: "この環境ではWebGLが低速または制限されている可能性があります。ライトモードや下のリンクをご利用ください。",
  },
};

function DeskPosterBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withDeskAssetVersion("/scenes/desk-studio-preview.webp")}
        alt=""
        width={1280}
        height={800}
        decoding="async"
        className="h-full w-full scale-105 object-cover object-center opacity-55 blur-[4px]"
      />
      <div className="absolute inset-0 bg-[var(--desk-bg)]/58 backdrop-blur-[2px]" />
    </div>
  );
}

function StudioFallbackPanel({
  locale,
  title,
  body,
  drawerOpen = false,
}: {
  locale: Locale;
  title: string;
  body: string;
  drawerOpen?: boolean;
}) {
  const copy = LOADER_COPY[locale];
  const linkCls =
    "inline-flex min-h-[44px] items-center rounded-full border border-[var(--desk-border)] bg-[var(--desk-panel)] px-3.5 font-mono text-[11px] text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] hover:text-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]";
  return (
    <div
      className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[var(--desk-bg)] px-6 text-center transition-[padding] duration-300 ${
        drawerOpen ? "md:pr-[464px]" : ""
      }`}
      role="alert"
    >
      <DeskPosterBackdrop />
      <div className="relative z-10 flex flex-col items-center">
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
    </div>
  );
}

function PreloaderView({ locale, progress }: { locale: Locale; progress: number }) {
  const copy = LOADER_COPY[locale];
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));
  return (
    <div
      className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[var(--desk-bg)] px-6 text-center"
      role="status"
      aria-live="polite"
    >
      <DeskPosterBackdrop />
      <div className="relative z-10 flex flex-col items-center rounded-2xl border border-[var(--desk-border)] bg-[var(--desk-panel)] px-8 py-7 backdrop-blur-md">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--desk-muted)]">{copy.label}</p>
        <p className="mt-2 font-mono text-3xl font-light font-tabular text-[var(--desk-ink)]">{clamped}%</p>
        <div className="mt-4 h-[2px] w-48 overflow-hidden rounded-full bg-[var(--desk-border)]" aria-hidden="true">
          <div
            className="h-full bg-[var(--desk-matcha)] transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${clamped / 100})`, transformOrigin: "left" }}
          />
        </div>
        <p className="mt-3 font-mono text-[11px] text-[var(--desk-muted)]">{copy.sub}</p>
        <Link
          href={`/${locale}`}
          className="mt-6 inline-flex min-h-[44px] items-center rounded-full border border-[var(--desk-border)] bg-[var(--desk-bg)]/60 px-4 font-mono text-[11px] text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] hover:text-[var(--desk-matcha)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
        >
          {copy.lite}
        </Link>
      </div>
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
  const frameDoneRef = useRef(false);
  const glbsReadyRef = useRef(false);
  const readyTimerRef = useRef<number | null>(null);
  const glbSafetyTimerRef = useRef<number | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;
  const copy = LOADER_COPY[props.locale];

  const markReady = useCallback(() => {
    if (reachedReadyRef.current) return;
    reachedReadyRef.current = true;
    propsRef.current.onModeFallback?.(false);
    setStalled(false);
    setProgress(100);
    if (glbSafetyTimerRef.current !== null) {
      window.clearTimeout(glbSafetyTimerRef.current);
      glbSafetyTimerRef.current = null;
    }
    readyTimerRef.current = window.setTimeout(() => setReady(true), 160);
  }, []);

  const handleGlbsReady = useCallback(() => {
    glbsReadyRef.current = true;
    propsRef.current.onGlbsReady?.();
    if (frameDoneRef.current) markReady();
  }, [markReady]);

  const handleProgress = useCallback((pct: number) => {
    setProgress((prev) => Math.max(prev, pct));
    propsRef.current.onLoadProgress?.(pct);
    if (pct >= 78 && !frameDoneRef.current) {
      frameDoneRef.current = true;
      if (glbsReadyRef.current) {
        markReady();
      } else if (glbSafetyTimerRef.current === null) {
        glbSafetyTimerRef.current = window.setTimeout(markReady, 3200);
      }
    }
    if (pct >= 100) markReady();
  }, [markReady]);

  useEffect(() => {
    const stallTimer = window.setTimeout(() => {
      if (!reachedReadyRef.current) {
        setStalled(true);
        propsRef.current.onModeFallback?.(true);
      }
    }, 12_000);
    return () => {
      window.clearTimeout(stallTimer);
      if (readyTimerRef.current !== null) window.clearTimeout(readyTimerRef.current);
      if (glbSafetyTimerRef.current !== null) window.clearTimeout(glbSafetyTimerRef.current);
    };
  }, []);

  return (
    <DeskWebGLErrorBoundary locale={props.locale}>
      <div className="relative h-full w-full">
        <DynamicDeskSceneCanvas {...props} onLoadProgress={handleProgress} onGlbsReady={handleGlbsReady} />
        {stalled ? (
          <div className="absolute inset-0 z-30">
            <StudioFallbackPanel locale={props.locale} title={copy.stallTitle} body={copy.stallBody} drawerOpen={props.drawerOpen} />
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
