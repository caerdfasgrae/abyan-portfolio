"use client";

import { ArrowLeft, LampDesk, Moon, RotateCcw, Sun, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createDeskLofiAudio, type DeskLofiAudioController } from "@/components/desk/desk-lofi-audio";
import { DeskPropDrawer } from "@/components/desk/desk-prop-drawer";
import { DESK_PROP_LIST, DESK_PROPS, type DeskPropId } from "@/components/desk/desk-props";
import { DeskSceneLoader } from "@/components/desk/desk-scene-loader";
import { showSpatialToast } from "@/components/ui/spatial-toast";
import type { Locale } from "@/i18n";

const DESK_COPY = {
  en: {
    back: "Back to Lite Mode",
    dark: "3D Desk · Midnight Lo-Fi",
    light: "3D Desk · Morning Mist",
    lampOn: "Turn desk lamp off",
    lampOff: "Turn desk lamp on",
    audioOn: "Mute Lo-Fi rain audio",
    audioOff: "Play Lo-Fi rain audio",
    themeDark: "Switch to Morning Mist",
    themeLight: "Switch to Midnight Lo-Fi",
    reset: "Reset camera view",
    hint: "Drag to look around · Click any prop to inspect",
    fallback: "3D canvas paused (reduced motion or WebGL unavailable). Use the Quick Prop Explorer below to inspect every item.",
    explorer: "Quick Prop Explorer",
    tLampOn: "Warm brass lamp turned on",
    tLampOff: "Warm brass lamp dimmed off",
    tAudioOn: "Lo-Fi rain ambience playing",
    tAudioOff: "Lo-Fi rain ambience muted",
    tAudioBlock: "Audio blocked by browser — tap again to enable",
    tDark: "Midnight Lo-Fi Study active",
    tLight: "Morning Mist Study active",
    tReset: "Camera returned to desk overview",
    tGreet: 'Arisu nods: "Welcome to the quiet study!"',
  },
  id: {
    back: "Kembali ke Mode Ringan",
    dark: "Meja 3D · Lo-Fi Tengah Malam",
    light: "Meja 3D · Kabut Pagi",
    lampOn: "Matikan lampu meja",
    lampOff: "Nyalakan lampu meja",
    audioOn: "Bisukan audio hujan Lo-Fi",
    audioOff: "Putar audio hujan Lo-Fi",
    themeDark: "Ganti ke Kabut Pagi",
    themeLight: "Ganti ke Lo-Fi Tengah Malam",
    reset: "Reset sudut kamera",
    hint: "Geser untuk melihat sekitar · Klik objek untuk inspeksi",
    fallback: "Kanvas 3D dijeda (preferensi gerak minimal atau WebGL tidak tersedia). Gunakan Penjelajah Objek di bawah.",
    explorer: "Penjelajah Objek Cepat",
    tLampOn: "Lampu meja hangat dinyalakan",
    tLampOff: "Lampu meja diredupkan",
    tAudioOn: "Ambien hujan Lo-Fi diputar",
    tAudioOff: "Ambien hujan Lo-Fi dibisukan",
    tAudioBlock: "Audio diblokir browser — ketuk lagi untuk mengaktifkan",
    tDark: "Suasana Lo-Fi Tengah Malam aktif",
    tLight: "Suasana Kabut Pagi aktif",
    tReset: "Kamera kembali ke tampilan meja",
    tGreet: 'Arisu mengangguk: "Selamat datang di ruang kerja tenang!"',
  },
  ja: {
    back: "ライトモードへ戻る",
    dark: "3Dデスク · ミッドナイト Lo-Fi",
    light: "3Dデスク · 朝霧の書斎",
    lampOn: "デスクランプを消灯",
    lampOff: "デスクランプを点灯",
    audioOn: "Lo-Fi 雨音をミュート",
    audioOff: "Lo-Fi 雨音を再生",
    themeDark: "朝霧モードへ切替",
    themeLight: "ミッドナイト Lo-Fi へ切替",
    reset: "カメラ視点をリセット",
    hint: "ドラッグで視点移動 · 小物をクリックして詳細を表示",
    fallback: "3Dキャンバスを停止しています（視差効果の軽減またはWebGL非対応）。下のクイック探索からご覧ください。",
    explorer: "クイック探索",
    tLampOn: "温かい真鍮ランプを点灯しました",
    tLampOff: "デスクランプを消灯しました",
    tAudioOn: "Lo-Fi 雨音の再生を開始しました",
    tAudioOff: "Lo-Fi 雨音をミュートしました",
    tAudioBlock: "音声がブロックされました — もう一度お試しください",
    tDark: "ミッドナイト Lo-Fi モード",
    tLight: "朝霧の書斎モード",
    tReset: "カメラを初期視点に戻しました",
    tGreet: "アリスがお辞儀しました：「静かな書斎へようこそ！」",
  },
} satisfies Record<Locale, Record<string, string>>;

const ICON_BTN =
  "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border px-3 transition-colors duration-150";

export function DeskExperience({ locale }: { locale: Locale }) {
  const copy = DESK_COPY[locale];
  const [isDark, setIsDark] = useState(true);
  const [lampOn, setLampOn] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [selectedPropId, setSelectedPropId] = useState<DeskPropId | null>(null);
  const [hoveredPropId, setHoveredPropId] = useState<DeskPropId | null>(null);
  const [resetToken, setResetToken] = useState(0);
  const [figurineNodToken, setFigurineNodToken] = useState(0);
  const [isFallback, setIsFallback] = useState(false);
  const audioRef = useRef<DeskLofiAudioController | null>(null);

  useEffect(() => {
    const syncTheme = () => setIsDark(document.documentElement.classList.contains("dark"));
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  const toggleLamp = useCallback(() => {
    setLampOn((prev) => {
      const next = !prev;
      showSpatialToast(next ? copy.tLampOn : copy.tLampOff);
      return next;
    });
  }, [copy.tLampOff, copy.tLampOn]);

  const toggleTheme = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("abyan-theme", next ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
    setIsDark(next);
    showSpatialToast(next ? copy.tDark : copy.tLight);
  }, [copy.tDark, copy.tLight]);

  const toggleAudio = useCallback(async () => {
    if (!audioRef.current) audioRef.current = createDeskLofiAudio();
    const ctrl = audioRef.current;
    if (ctrl.isPlaying()) {
      ctrl.stop();
      setAudioPlaying(false);
      showSpatialToast(copy.tAudioOff);
      return;
    }
    const ok = await ctrl.start();
    setAudioPlaying(ok);
    showSpatialToast(ok ? copy.tAudioOn : copy.tAudioBlock);
  }, [copy.tAudioBlock, copy.tAudioOff, copy.tAudioOn]);

  const handleResetView = useCallback(() => {
    setSelectedPropId(null);
    setResetToken((prev) => prev + 1);
    showSpatialToast(copy.tReset);
  }, [copy.tReset]);

  const handleSelectProp = useCallback(
    (id: DeskPropId) => {
      switch (DESK_PROPS[id].kind) {
        case "drawer":
          setSelectedPropId(id);
          break;
        case "toggle-lamp":
          toggleLamp();
          break;
        case "toggle-audio":
          void toggleAudio();
          break;
        case "toggle-theme":
          toggleTheme();
          break;
        case "greet":
          setFigurineNodToken((prev) => prev + 1);
          showSpatialToast(copy.tGreet);
          break;
      }
    },
    [copy.tGreet, toggleAudio, toggleLamp, toggleTheme],
  );

  const selectedProp = selectedPropId ? DESK_PROPS[selectedPropId] : null;
  const hoveredLabel = hoveredPropId ? DESK_PROPS[hoveredPropId].label[locale] : null;
  const activeTone = "border-matcha/60 bg-matcha/15 text-matcha";
  const idleTone = "border-hairline bg-surface text-muted hover:text-ink";

  return (
    <section className="relative flex min-h-[calc(100dvh-65px)] flex-col overflow-hidden bg-canvas lg:min-h-dvh">
      <header className="z-20 flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-rail/90 px-3 py-2.5 backdrop-blur-md sm:px-5">
        <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-3">
          <Link
            href={`/${locale}`}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-hairline bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors duration-150 hover:border-matcha hover:text-matcha"
          >
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{copy.back}</span>
          </Link>
          <p className="truncate font-mono text-[11px] uppercase tracking-[0.08em] text-muted sm:text-xs">
            {isDark ? copy.dark : copy.light}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button type="button" onClick={toggleLamp} aria-pressed={lampOn} aria-label={lampOn ? copy.lampOn : copy.lampOff} className={`${ICON_BTN} ${lampOn ? activeTone : idleTone}`}>
            <LampDesk className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => void toggleAudio()} aria-pressed={audioPlaying} aria-label={audioPlaying ? copy.audioOn : copy.audioOff} className={`${ICON_BTN} ${audioPlaying ? activeTone : idleTone}`}>
            {audioPlaying ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
          </button>
          <button type="button" onClick={toggleTheme} aria-pressed={isDark} aria-label={isDark ? copy.themeDark : copy.themeLight} className={`${ICON_BTN} border-hairline bg-surface text-ink hover:border-matcha hover:text-matcha`}>
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>
          <button type="button" onClick={handleResetView} aria-label={copy.reset} className={`${ICON_BTN} border-hairline bg-surface text-ink hover:border-matcha hover:text-matcha`}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {isFallback ? (
        <div role="status" className="z-10 border-b border-camellia/35 bg-camellia/10 px-4 py-2.5 text-center text-xs text-ink sm:px-6">
          {copy.fallback}
        </div>
      ) : null}

      <div className="relative min-h-[420px] flex-1">
        <DeskSceneLoader
          locale={locale}
          isDark={isDark}
          lampOn={lampOn}
          audioPlaying={audioPlaying}
          selectedPropId={selectedPropId}
          resetToken={resetToken}
          figurineNodToken={figurineNodToken}
          onSelectProp={handleSelectProp}
          onHoverProp={setHoveredPropId}
          onModeFallback={setIsFallback}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center px-3">
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-hairline bg-rail/85 px-3.5 py-1.5 font-mono text-[11px] text-ink backdrop-blur-md sm:text-xs">
            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${hoveredLabel ? "bg-matcha" : "bg-muted/70"}`} aria-hidden="true" />
            <span className="truncate">{hoveredLabel ?? copy.hint}</span>
          </div>
        </div>
      </div>

      <nav aria-label={copy.explorer} className="z-20 border-t border-hairline bg-rail/95 px-3 py-3 sm:px-5">
        <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">{copy.explorer}</p>
        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {DESK_PROP_LIST.map((prop) => {
            const isSelected = selectedPropId === prop.id;
            const isActive =
              (prop.kind === "toggle-lamp" && lampOn) ||
              (prop.kind === "toggle-audio" && audioPlaying) ||
              (prop.kind === "toggle-theme" && isDark);
            return (
              <button
                key={prop.id}
                type="button"
                onClick={() => handleSelectProp(prop.id)}
                aria-pressed={prop.kind === "drawer" ? isSelected : isActive}
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors duration-150 ${
                  isSelected
                    ? "border-matcha bg-matcha text-on-matcha"
                    : isActive
                      ? "border-matcha/50 bg-matcha/10 text-matcha hover:border-matcha"
                      : "border-hairline bg-surface text-ink hover:border-matcha hover:text-matcha"
                }`}
              >
                <span className="font-tabular opacity-75">{prop.index}</span>
                <span>{prop.shortLabel[locale]}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <DeskPropDrawer prop={selectedProp} locale={locale} onClose={() => setSelectedPropId(null)} />
    </section>
  );
}
