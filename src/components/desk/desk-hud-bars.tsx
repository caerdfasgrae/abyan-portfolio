"use client";

import { ArrowLeft, ArrowUpRight, ChevronRight, CloudRain, Compass, FileText, HelpCircle, LampDesk, MapPin, Minus, Moon, Plus, RotateCcw, Sun, Volume2, VolumeX, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { DeskCameraPreset } from "@/components/desk/desk-scene-canvas";
import { DESK_PROPS, type DeskPropId } from "@/components/desk/desk-props";
import type { Locale } from "@/i18n";

const FEATURED_IDS: readonly DeskPropId[] = ["DESK_MONITOR_ARISU", "DESK_PHONE_CELENGAN", "DESK_PLAQUE_PEDAS"];
const PROFILE_IDS: readonly DeskPropId[] = ["DESK_WATCH_AMAZFIT", "DESK_MATCHA_CHAWAN", "DESK_NOTEBOOK_CV", "DESK_WALL_PORTRAIT", "DESK_FIGURINE_ARISU"];
const CAMERA_PRESETS: readonly DeskCameraPreset[] = ["overview", "workspace", "lofi", "window"];
const PRESET_KEYS: Record<DeskCameraPreset, string> = { overview: "1", workspace: "2", lofi: "3", window: "4" };
const LOCALES: ReadonlyArray<{ id: Locale; label: string }> = [
  { id: "en", label: "EN" },
  { id: "ja", label: "日本語" },
  { id: "id", label: "ID" },
];
const FOCUS_RING = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] focus-visible:ring-offset-1 focus-visible:ring-offset-[var(--desk-bg)]";
const KBD_CLS = "inline-flex h-[17px] min-w-[17px] items-center justify-center rounded border border-[var(--desk-border)] bg-[var(--desk-bg)]/70 px-1 font-mono text-[9.5px] leading-none opacity-80";

export interface DeskHudCopy {
  back: string; resume: string; resumeAria: string; presetGroup: string;
  pOverview: string; pWorkspace: string; pLofi: string; pWindow: string;
  tour: string; tourAria: string;
  lampOn: string; lampOff: string; rainOn: string; rainOff: string;
  audioOn: string; audioOff: string; themeDark: string; themeLight: string;
  hotspotsOn: string; hotspotsOff: string;
  reset: string; shortcutsTitle: string; shortcutsAria: string; shortcutsBtn: string; closeShortcuts: string;
  featuredLabel: string; profileLabel: string; dockAria: string; utilityAria: string;
  hintShort: string; hint: string; discoveredAria: string;
  zoomIn: string; zoomOut: string;
  skPresets: string; skTour: string; skLamp: string; skRain: string; skTheme: string;
  skAudio: string; skHotspots: string; skStep: string; skEsc: string; skReset: string;
}

function useLocalClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = () =>
      new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Jakarta" }).format(new Date());
    const tick = () => setTime(fmt());
    tick();
    const id = window.setInterval(tick, 30_000);
    return () => window.clearInterval(id);
  }, []);
  return time;
}

export function DeskTopBar(props: {
  locale: Locale; copy: DeskHudCopy; isDark: boolean;
  cameraPreset: DeskCameraPreset; selectedPropId: DeskPropId | null; tourActive: boolean;
  discoveredCount: number; discoverableTotal: number;
  onSelectPreset: (p: DeskCameraPreset) => void; onStartTour: () => void;
  onZoomIn: () => void; onZoomOut: () => void;
}) {
  const {
    locale, copy, cameraPreset, selectedPropId, tourActive,
    discoveredCount, discoverableTotal, onSelectPreset, onStartTour, onZoomIn, onZoomOut,
  } = props;
  const clock = useLocalClock();
  const presetLabels: Record<DeskCameraPreset, string> = {
    overview: copy.pOverview, workspace: copy.pWorkspace, lofi: copy.pLofi, window: copy.pWindow,
  };
  const pill = "border border-[var(--desk-border)] bg-[var(--desk-panel)] backdrop-blur-md";

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-1.5 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-1 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex items-center gap-2">
          <Link
            href={`/${locale}`}
            aria-label={copy.back}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] sm:gap-2 sm:px-3.5 sm:text-xs ${pill} ${FOCUS_RING}`}
          >
            <span aria-hidden="true" className="font-mono text-[11px] font-semibold tracking-[0.08em] text-[var(--desk-matcha)]">AZ</span>
            <span aria-hidden="true" className="h-3 w-px bg-[var(--desk-border)]" />
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{copy.back}</span>
          </Link>

          <Link
            href={`/${locale}/resume`}
            aria-label={copy.resumeAria}
            className={`hidden min-h-[44px] items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[var(--desk-ink)] transition-colors duration-150 hover:border-[var(--desk-matcha)] sm:inline-flex ${pill} ${FOCUS_RING}`}
          >
            <FileText className="h-3.5 w-3.5 shrink-0 text-[var(--desk-matcha)]" aria-hidden="true" />
            <span className="whitespace-nowrap">{copy.resume}</span>
            <ArrowUpRight className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
          </Link>

          <div className={`hidden min-h-[44px] min-w-[144px] items-center justify-center gap-2 rounded-full px-3.5 font-mono text-[11px] tabular-nums font-tabular text-[var(--desk-muted)] xl:inline-flex ${pill}`}>
            <span>Jakarta · WIB</span>
            <span className="inline-block min-w-[5ch] text-center text-[var(--desk-ink)] tabular-nums">{clock ?? "--:--"}</span>
          </div>
        </div>

        <div className={`pointer-events-auto flex items-center gap-1.5 transition-opacity duration-200 sm:gap-2 ${selectedPropId !== null && !tourActive ? "md:pointer-events-none md:opacity-0" : "opacity-100"}`}>
          <div role="group" aria-label={copy.presetGroup} className={`hidden min-h-[44px] items-center rounded-full p-0.5 md:inline-flex ${pill}`}>
            {CAMERA_PRESETS.map((preset) => {
              const active = !tourActive && selectedPropId === null && cameraPreset === preset;
              return (
                <button
                  key={preset} type="button" onClick={() => onSelectPreset(preset)} aria-pressed={active}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-2.5 font-mono text-[11px] transition-colors duration-150 lg:px-3 ${FOCUS_RING} ${
                    active ? "bg-[var(--desk-matcha)] font-medium text-[var(--desk-on-matcha)]" : "text-[var(--desk-muted)] hover:text-[var(--desk-ink)]"
                  }`}
                >
                  <span>{presetLabels[preset]}</span>
                  <kbd className={`hidden lg:inline-flex h-[16px] min-w-[16px] items-center justify-center rounded border px-1 text-[9px] leading-none ${
                    active ? "border-white/30 bg-black/15 text-current" : "border-[var(--desk-border)] bg-[var(--desk-bg)]/55 text-[var(--desk-muted)]"
                  }`}>
                    {PRESET_KEYS[preset]}
                  </kbd>
                </button>
              );
            })}
          </div>

          <span
            aria-label={`${copy.discoveredAria} (${discoveredCount}/${discoverableTotal})`}
            title={`${copy.discoveredAria} (${discoveredCount}/${discoverableTotal})`}
            className={`hidden min-h-[44px] items-center gap-1.5 rounded-full px-3 font-mono text-[11px] font-tabular text-[var(--desk-muted)] md:inline-flex ${pill}`}
          >
            <MapPin className="h-3.5 w-3.5 text-[var(--desk-matcha)]" aria-hidden="true" />
            <span className="text-[var(--desk-ink)]">{discoveredCount}</span>
            <span className="opacity-50">/</span>
            <span>{discoverableTotal}</span>
          </span>

          <button
            type="button" onClick={onStartTour} aria-pressed={tourActive} aria-label={copy.tourAria}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 font-mono text-[11px] transition-colors duration-150 sm:px-3.5 ${FOCUS_RING} ${
              tourActive
                ? "border border-[var(--desk-matcha)] bg-[var(--desk-matcha)] font-medium text-[var(--desk-on-matcha)]"
                : `${pill} text-[var(--desk-ink)] hover:border-[var(--desk-matcha)]`
            }`}
          >
            <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.tour}</span>
            <kbd className={`hidden lg:inline-flex h-[16px] min-w-[16px] items-center justify-center rounded border px-1 text-[9px] leading-none ${
              tourActive ? "border-white/30 bg-black/15 text-current" : "border-[var(--desk-border)] bg-[var(--desk-bg)]/55 text-[var(--desk-muted)]"
            }`}>T</kbd>
          </button>

          <nav aria-label={locale === "ja" ? "言語切替" : locale === "id" ? "Pilihan bahasa" : "Language switcher"} className={`inline-flex min-h-[44px] items-center rounded-full p-0.5 ${pill}`}>
            {LOCALES.map((loc) => {
              const active = locale === loc.id;
              return (
                <Link
                  key={loc.id} href={`/${loc.id}/desk`} aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-[44px] min-w-[38px] items-center justify-center rounded-full px-2 font-mono text-[11px] transition-colors duration-150 sm:px-2.5 ${FOCUS_RING} ${
                    active ? "bg-[var(--desk-matcha)] font-medium text-[var(--desk-on-matcha)]" : "text-[var(--desk-muted)] hover:text-[var(--desk-ink)]"
                  }`}
                >
                  {loc.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Camera Presets & Dedicated Zoom Row (< md) */}
      {selectedPropId === null && !tourActive ? (
        <div className="pointer-events-auto flex items-center justify-between gap-2 md:hidden">
          <div role="group" aria-label={copy.presetGroup} className={`flex min-w-0 items-center gap-0.5 overflow-x-auto rounded-full p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${pill}`}>
            {CAMERA_PRESETS.map((preset) => {
              const active = cameraPreset === preset;
              return (
                <button
                  key={preset} type="button" onClick={() => onSelectPreset(preset)} aria-pressed={active}
                  className={`inline-flex min-h-[44px] shrink-0 items-center rounded-full px-2.5 font-mono text-[10.5px] transition-colors duration-150 ${FOCUS_RING} ${
                    active ? "bg-[var(--desk-matcha)] font-medium text-[var(--desk-on-matcha)]" : "text-[var(--desk-muted)]"
                  }`}
                >
                  {presetLabels[preset]}
                </button>
              );
            })}
          </div>

          <div className={`inline-flex shrink-0 items-center rounded-full p-0.5 ${pill}`}>
            <button
              type="button"
              onClick={onZoomOut}
              aria-label={copy.zoomOut}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--desk-ink)] ${FOCUS_RING}`}
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onZoomIn}
              aria-label={copy.zoomIn}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--desk-ink)] ${FOCUS_RING}`}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
}

function UtilityIconButton(props: {
  label: string; shortcut?: string; active: boolean; pressed?: boolean; className?: string; dataAudioToggle?: boolean;
  onClick: () => void; children: React.ReactNode;
}) {
  const { label, shortcut, active, pressed, className = "", dataAudioToggle, onClick, children } = props;
  const displayCls = className.includes("hidden") ? "" : "inline-flex";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={shortcut ? `${label} (${shortcut})` : label}
      {...(dataAudioToggle ? { "data-audio-toggle": "true" } : {})}
      {...(typeof pressed === "boolean" ? { "aria-pressed": pressed } : {})}
      className={`group relative ${displayCls} min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-colors duration-150 ${FOCUS_RING} ${
        active
          ? "bg-[var(--desk-matcha)]/18 text-[var(--desk-matcha)]"
          : "text-[var(--desk-muted)] hover:text-[var(--desk-ink)]"
      } ${className}`}
    >
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none hidden sm:inline-flex items-center gap-1.5 absolute top-1/2 right-[calc(100%+10px)] -translate-y-1/2 whitespace-nowrap rounded-full border border-[var(--desk-border)] bg-[var(--desk-panel)] px-2.5 py-1 font-mono text-[11px] text-[var(--desk-ink)] opacity-0 backdrop-blur-md transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <span>{label}</span>
        {shortcut ? <kbd className={KBD_CLS}>{shortcut}</kbd> : null}
      </span>
    </button>
  );
}

export function DeskUtilityRail(props: {
  copy: DeskHudCopy; isDark: boolean; lampOn: boolean; rainEnabled: boolean; audioPlaying: boolean;
  showHotspots: boolean; showLegend: boolean;
  onToggleLamp: () => void; onToggleRain: () => void; onToggleTheme: () => void;
  onToggleAudio: () => void; onToggleHotspots: () => void; onReset: () => void; onToggleLegend: () => void;
}) {
  const {
    copy, isDark, lampOn, rainEnabled, audioPlaying, showHotspots, showLegend,
    onToggleLamp, onToggleRain, onToggleTheme, onToggleAudio, onToggleHotspots, onReset, onToggleLegend,
  } = props;

  return (
    <div className="pointer-events-none fixed right-2.5 bottom-[74px] z-20 flex flex-col items-end gap-2 sm:absolute sm:right-4 sm:bottom-24">
      {showLegend ? (
        <div
          role="dialog" aria-label={copy.shortcutsTitle}
          className="pointer-events-auto hidden w-[262px] rounded-xl border border-[var(--desk-border)] bg-[var(--desk-panel)] p-3.5 text-[11px] text-[var(--desk-ink)] backdrop-blur-md md:block"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--desk-matcha)]">{copy.shortcutsTitle}</span>
            <button type="button" onClick={onToggleLegend} aria-label={copy.closeShortcuts} className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[var(--desk-muted)] hover:text-[var(--desk-ink)] ${FOCUS_RING}`}>
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <dl className="space-y-1.5 font-mono text-[11px]">
            <div className="flex justify-between gap-2"><dt className="text-[var(--desk-muted)]">1–4</dt><dd>{copy.skPresets}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[var(--desk-muted)]">T / 5</dt><dd>{copy.skTour}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[var(--desk-muted)]">L</dt><dd>{copy.skLamp}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[var(--desk-muted)]">W</dt><dd>{copy.skRain}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[var(--desk-muted)]">N</dt><dd>{copy.skTheme}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[var(--desk-muted)]">M</dt><dd>{copy.skAudio}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[var(--desk-muted)]">H</dt><dd>{copy.skHotspots}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[var(--desk-muted)]">← / →</dt><dd>{copy.skStep}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[var(--desk-muted)]">R</dt><dd>{copy.skReset}</dd></div>
            <div className="flex justify-between gap-2"><dt className="text-[var(--desk-muted)]">Esc</dt><dd>{copy.skEsc}</dd></div>
          </dl>
        </div>
      ) : null}

      <div
        role="toolbar" aria-label={copy.utilityAria}
        className="pointer-events-auto flex flex-col items-center gap-0.5 rounded-full border border-[var(--desk-border)] bg-[var(--desk-panel)] p-1 backdrop-blur-md"
      >
        <UtilityIconButton label={lampOn ? copy.lampOn : copy.lampOff} shortcut="L" active={lampOn} pressed={lampOn} onClick={onToggleLamp}>
          <LampDesk className="h-4 w-4" aria-hidden="true" />
        </UtilityIconButton>
        <UtilityIconButton label={rainEnabled ? copy.rainOn : copy.rainOff} shortcut="W" active={rainEnabled} pressed={rainEnabled} onClick={onToggleRain}>
          <CloudRain className="h-4 w-4" aria-hidden="true" />
        </UtilityIconButton>
        <UtilityIconButton label={isDark ? copy.themeDark : copy.themeLight} shortcut="N" active={false} pressed={isDark} onClick={onToggleTheme}>
          {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
        </UtilityIconButton>
        <UtilityIconButton dataAudioToggle label={audioPlaying ? copy.audioOn : copy.audioOff} shortcut="M" active={audioPlaying} pressed={audioPlaying} onClick={onToggleAudio}>
          {audioPlaying ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
        </UtilityIconButton>
        <UtilityIconButton label={showHotspots ? copy.hotspotsOn : copy.hotspotsOff} shortcut="H" active={showHotspots} pressed={showHotspots} onClick={onToggleHotspots}>
          <MapPin className="h-4 w-4" aria-hidden="true" />
        </UtilityIconButton>
        <UtilityIconButton label={copy.reset} shortcut="R" active={false} onClick={onReset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </UtilityIconButton>
        <UtilityIconButton label={copy.shortcutsAria} shortcut="?" active={showLegend} pressed={showLegend} onClick={onToggleLegend} className="hidden md:inline-flex">
          <HelpCircle className="h-4 w-4" aria-hidden="true" />
        </UtilityIconButton>
      </div>
    </div>
  );
}

export function DeskPropDock(props: {
  locale: Locale; copy: DeskHudCopy; selectedPropId: DeskPropId | null;
  hoveredLabel: string | null; showHint: boolean;
  onSelectProp: (id: DeskPropId) => void;
  onToggleLegend: () => void;
  onStartTour?: () => void;
}) {
  const { locale, copy, selectedPropId, hoveredLabel, showHint, onSelectProp, onToggleLegend, onStartTour } = props;
  const navRef = useRef<HTMLElement | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;
    const syncOverflow = () => {
      setCanScrollLeft(el.scrollLeft > 8);
      setCanScrollRight(el.scrollWidth - el.clientWidth - el.scrollLeft > 8);
    };
    syncOverflow();
    el.addEventListener("scroll", syncOverflow, { passive: true });
    window.addEventListener("resize", syncOverflow);
    return () => {
      el.removeEventListener("scroll", syncOverflow);
      window.removeEventListener("resize", syncOverflow);
    };
  }, [locale]);

  const renderBtn = (id: DeskPropId, featured: boolean) => {
    const spec = DESK_PROPS[id];
    const active = selectedPropId === id;
    return (
      <button
        key={id} type="button" onClick={() => onSelectProp(id)} aria-pressed={active}
        className={`inline-flex min-h-[44px] shrink-0 snap-start items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[11.5px] transition-colors duration-150 sm:px-3 sm:text-[12px] ${FOCUS_RING} ${
          active
            ? "bg-[var(--desk-matcha)] font-medium text-[var(--desk-on-matcha)]"
            : featured
              ? "font-medium text-[var(--desk-ink)] hover:bg-[var(--desk-matcha)]/14 hover:text-[var(--desk-matcha)]"
              : "text-[var(--desk-muted)] hover:bg-[var(--desk-surface)]/70 hover:text-[var(--desk-ink)]"
        }`}
      >
        {featured ? <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${active ? "bg-[var(--desk-on-matcha)]" : "bg-[var(--desk-matcha)]"}`} /> : null}
        <span>{spec.shortLabel[locale]}</span>
      </button>
    );
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-4">
      {(hoveredLabel || showHint) ? (
        <div className="pointer-events-auto inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--desk-border)] bg-[var(--desk-panel)] px-3 py-1 font-mono text-[10.5px] text-[var(--desk-ink)] backdrop-blur-md transition-opacity duration-300 sm:px-3.5 sm:py-1.5 sm:text-[11px]">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${hoveredLabel ? "bg-[var(--desk-matcha)]" : "bg-[var(--desk-muted)]"}`} aria-hidden="true" />
          {hoveredLabel ? (
            <span className="whitespace-nowrap">{hoveredLabel}</span>
          ) : (
            <>
              <span className="whitespace-nowrap sm:hidden">{copy.hintShort}</span>
              <span className="hidden whitespace-nowrap sm:inline">{copy.hint}</span>
              {onStartTour ? (
                <button
                  type="button"
                  onClick={onStartTour}
                  className={`inline-flex min-h-[28px] shrink-0 items-center gap-1 rounded-full bg-[var(--desk-matcha)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--desk-on-matcha)] transition-opacity duration-150 hover:opacity-90 ${FOCUS_RING}`}
                >
                  <Compass className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>{copy.tour}</span>
                </button>
              ) : null}
              <button
                type="button"
                onClick={onToggleLegend}
                className={`hidden md:inline-flex items-center gap-1 rounded-full border border-[var(--desk-border)] bg-[var(--desk-bg)]/60 px-2 py-0.5 text-[10px] text-[var(--desk-matcha)] transition-colors duration-150 hover:border-[var(--desk-matcha)] ${FOCUS_RING}`}
              >
                <span>{copy.shortcutsBtn}</span>
                <kbd className="text-[9px] opacity-85">?</kbd>
              </button>
            </>
          )}
        </div>
      ) : null}

      <div className="pointer-events-auto relative max-w-[calc(100vw-24px)] overflow-hidden rounded-full border border-[var(--desk-border)] bg-[var(--desk-panel)] backdrop-blur-md sm:max-w-[calc(100vw-116px)]">
        <nav
          ref={navRef}
          aria-label={copy.dockAria}
          className="flex snap-x snap-mandatory items-center gap-1 overflow-x-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div role="group" aria-label={copy.featuredLabel} className="flex shrink-0 items-center gap-0.5">
            {FEATURED_IDS.map((id) => renderBtn(id, true))}
          </div>
          <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-[var(--desk-border)]" />
          <div role="group" aria-label={copy.profileLabel} className="flex shrink-0 items-center gap-0.5">
            {PROFILE_IDS.map((id) => renderBtn(id, false))}
          </div>
        </nav>
        {canScrollLeft ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-[var(--desk-bg)] via-[var(--desk-panel)]/85 to-transparent"
          />
        ) : null}
        {canScrollRight ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 flex w-9 items-center justify-end bg-gradient-to-l from-[var(--desk-bg)] via-[var(--desk-panel)]/90 to-transparent pr-1 text-[var(--desk-muted)]"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </div>
        ) : null}
      </div>
    </div>
  );
}
