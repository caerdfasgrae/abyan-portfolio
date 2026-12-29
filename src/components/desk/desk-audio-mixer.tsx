"use client";

import { CloudRain, Headphones, Music, Sun, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { AudioVibe } from "@/components/desk/desk-lofi-audio";
import { useDialogFocusTrap } from "@/hooks/use-dialog-focus-trap";
import type { Locale } from "@/i18n";

export interface DeskAudioMixerProps {
  open: boolean;
  locale: Locale;
  audioPlaying: boolean;
  vibe: AudioVibe;
  musicVol: number;
  ambienceVol: number;
  onChangeVibe: (vibe: AudioVibe) => void;
  onChangeMusicVol: (v: number) => void;
  onChangeAmbienceVol: (v: number) => void;
  onToggleAudio: () => void;
  onClose: () => void;
}

const MIXER_COPY: Record<
  Locale,
  {
    kicker: string;
    title: string;
    close: string;
    vibeHeading: string;
    musicLabel: string;
    ambienceLabel: string;
    play: string;
    mute: string;
    vibes: Record<AudioVibe, { label: string; sub: string }>;
  }
> = {
  en: {
    kicker: "Headphones · Pegboard",
    title: "Studio Audio Mixer",
    close: "Close audio mixer",
    vibeHeading: "Soundscape Vibe",
    musicLabel: "Lo-Fi Music",
    ambienceLabel: "Rain / Ambience",
    play: "Play Audio",
    mute: "Mute Audio",
    vibes: {
      rhodes: { label: "Midnight Rhodes", sub: "Warm chords + rain" },
      rain: { label: "Window Rain Only", sub: "Soft patter + vinyl" },
      morning: { label: "Morning Mist", sub: "Bright keys + wind chime" },
    },
  },
  id: {
    kicker: "Headphone · Pegboard",
    title: "Mixer Audio Studio",
    close: "Tutup mixer audio",
    vibeHeading: "Suasana Suara",
    musicLabel: "Musik Lo-Fi",
    ambienceLabel: "Hujan / Ambience",
    play: "Putar Audio",
    mute: "Matikan Audio",
    vibes: {
      rhodes: { label: "Midnight Rhodes", sub: "Chord hangat + hujan" },
      rain: { label: "Window Rain Only", sub: "Hujan lembut + vinyl" },
      morning: { label: "Morning Mist", sub: "Piano cerah + furin" },
    },
  },
  ja: {
    kicker: "ヘッドホン · 有孔ボード",
    title: "スタジオ音声ミキサー",
    close: "ミキサーを閉じる",
    vibeHeading: "サウンドスケープ",
    musicLabel: "Lo-Fi 音楽",
    ambienceLabel: "雨音・環境音",
    play: "再生する",
    mute: "ミュート",
    vibes: {
      rhodes: { label: "Midnight Rhodes", sub: "コード + 雨音" },
      rain: { label: "Window Rain Only", sub: "雨音 + レコードノイズ" },
      morning: { label: "Morning Mist", sub: "明るい鍵盤 + 風鈴" },
    },
  },
};

const VIBE_ITEMS: ReadonlyArray<{ id: AudioVibe; icon: typeof Music }> = [
  { id: "rhodes", icon: Music },
  { id: "rain", icon: CloudRain },
  { id: "morning", icon: Sun },
];

export function DeskAudioMixer({
  open,
  locale,
  audioPlaying,
  vibe,
  musicVol,
  ambienceVol,
  onChangeVibe,
  onChangeMusicVol,
  onChangeAmbienceVol,
  onToggleAudio,
  onClose,
}: DeskAudioMixerProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const copy = MIXER_COPY[locale];

  useDialogFocusTrap(dialogRef, open, { initialFocusRef: closeRef });

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="false"
      aria-labelledby="desk-audio-mixer-title"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 mx-auto w-auto max-w-[330px] rounded-2xl border border-[var(--desk-border)] bg-[var(--desk-panel)] p-4 text-[var(--desk-ink)] shadow-2xl backdrop-blur-md sm:inset-x-auto sm:right-16 sm:bottom-20 sm:mx-0 sm:w-[308px]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--desk-matcha)]">
            <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{copy.kicker}</span>
          </p>
          <h2 id="desk-audio-mixer-title" className="mt-1 font-display text-lg font-medium leading-tight">
            {copy.title}
          </h2>
        </div>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[var(--desk-border)] text-[var(--desk-muted)] transition-colors duration-150 hover:border-[var(--desk-matcha)] hover:text-[var(--desk-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3.5">
        <p className="mb-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--desk-muted)]">
          {copy.vibeHeading}
        </p>
        <div className="space-y-1.5" role="radiogroup" aria-label={copy.vibeHeading}>
          {VIBE_ITEMS.map(({ id, icon: Icon }) => {
            const active = vibe === id;
            const label = copy.vibes[id];
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => onChangeVibe(id)}
                className={`flex min-h-[44px] w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] ${
                  active
                    ? "border-[var(--desk-matcha)] bg-[var(--desk-matcha)]/18 text-[var(--desk-ink)]"
                    : "border-[var(--desk-border)] bg-[var(--desk-surface)]/30 text-[var(--desk-muted)] hover:border-[var(--desk-matcha)]/60 hover:text-[var(--desk-ink)]"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? "text-[var(--desk-matcha)]" : ""}`} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-medium text-[var(--desk-ink)]">{label.label}</span>
                  <span className="block truncate font-mono text-[10px] text-[var(--desk-muted)]">{label.sub}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 space-y-3 border-t border-[var(--desk-border)] pt-3.5">
        <label className="block">
          <span className="flex items-center justify-between font-mono text-[11px]">
            <span className="text-[var(--desk-muted)]">{copy.musicLabel}</span>
            <span className="font-tabular text-[var(--desk-ink)]">{Math.round(musicVol * 100)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(musicVol * 100)}
            disabled={vibe === "rain"}
            onChange={(e) => onChangeMusicVol(Number(e.target.value) / 100)}
            className="mt-1.5 h-2 w-full cursor-pointer accent-[var(--desk-matcha)] disabled:opacity-40"
          />
        </label>

        <label className="block">
          <span className="flex items-center justify-between font-mono text-[11px]">
            <span className="text-[var(--desk-muted)]">{copy.ambienceLabel}</span>
            <span className="font-tabular text-[var(--desk-ink)]">{Math.round(ambienceVol * 100)}%</span>
          </span>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(ambienceVol * 100)}
            onChange={(e) => onChangeAmbienceVol(Number(e.target.value) / 100)}
            className="mt-1.5 h-2 w-full cursor-pointer accent-[var(--desk-matcha)]"
          />
        </label>
      </div>

      <button
        type="button"
        data-audio-toggle="true"
        onClick={onToggleAudio}
        aria-pressed={audioPlaying}
        className={`mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 text-xs font-medium transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--desk-matcha)] ${
          audioPlaying
            ? "bg-[var(--desk-matcha)] text-[var(--desk-on-matcha)] hover:opacity-90"
            : "border border-[var(--desk-border)] text-[var(--desk-ink)] hover:border-[var(--desk-matcha)]"
        }`}
      >
        {audioPlaying ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
        <span>{audioPlaying ? copy.mute : copy.play}</span>
      </button>
    </div>
  );
}
