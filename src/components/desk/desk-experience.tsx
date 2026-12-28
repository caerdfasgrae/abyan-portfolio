"use client";

import { ArrowLeft, Compass, LampDesk, Moon, RotateCcw, Sun, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { createDeskLofiAudio, type DeskLofiAudioController } from "@/components/desk/desk-lofi-audio";
import { DeskPropDrawer } from "@/components/desk/desk-prop-drawer";
import { DESK_PROP_LIST, DESK_PROPS, type DeskPropId } from "@/components/desk/desk-props";
import { type DeskCameraPreset, DeskSceneLoader } from "@/components/desk/desk-scene-loader";
import { showSpatialToast } from "@/components/ui/spatial-toast";
import type { Locale } from "@/i18n";

const DRAWER_PROPS = DESK_PROP_LIST.filter((prop) => prop.kind === "drawer");
const CAMERA_PRESETS: readonly DeskCameraPreset[] = ["overview", "workspace", "lofi", "window"];
const KEY_PRESET_MAP: Record<string, DeskCameraPreset> = { "1": "overview", "2": "workspace", "3": "lofi", "4": "window" };

const DESK_COPY = {
  en: {
    back: "Back to Lite Mode", dark: "Midnight Lo-Fi", light: "Morning Mist",
    presetGroup: "Camera presets", pOverview: "Overview", pWorkspace: "Workspace", pLofi: "Lo-Fi", pWindow: "Window",
    tour: "Tour", tourAria: "Start guided exhibition tour",
    lampOn: "Turn desk lamp off", lampOff: "Turn desk lamp on",
    audioOn: "Mute Lo-Fi rain audio", audioOff: "Play Lo-Fi rain audio",
    themeDark: "Switch to Morning Mist", themeLight: "Switch to Midnight Lo-Fi",
    reset: "Reset camera view", explorer: "Quick Prop Dock",
    hintShort: "Drag · Tap prop", hint: "Drag to orbit · Click prop to inspect · Keys 1–4 presets",
    fallback: "3D canvas paused (reduced motion or WebGL unavailable). Use the Quick Prop Dock below to inspect every item.",
    tLampOn: "Warm brass lamp turned on", tLampOff: "Warm brass lamp dimmed off",
    tAudioOn: "Lo-Fi weather ambience playing", tAudioOff: "Lo-Fi weather ambience muted",
    tAudioBlock: "Audio blocked by browser — tap again to enable",
    tDark: "Midnight Lo-Fi Study active", tLight: "Morning Mist Study active",
    tReset: "Camera returned to desk overview", tGreet: 'Arisu nods: "Welcome to the quiet study!"',
  },
  id: {
    back: "Kembali ke Mode Ringan", dark: "Lo-Fi Malam", light: "Kabut Pagi",
    presetGroup: "Preset kamera", pOverview: "Ikhtisar", pWorkspace: "Meja", pLofi: "Lo-Fi", pWindow: "Jendela",
    tour: "Tur", tourAria: "Mulai tur pameran terpandu",
    lampOn: "Matikan lampu meja", lampOff: "Nyalakan lampu meja",
    audioOn: "Bisukan audio hujan Lo-Fi", audioOff: "Putar audio hujan Lo-Fi",
    themeDark: "Ganti ke Kabut Pagi", themeLight: "Ganti ke Lo-Fi Tengah Malam",
    reset: "Reset sudut kamera", explorer: "Dock Objek Cepat",
    hintShort: "Geser · Ketuk objek", hint: "Geser untuk melihat · Klik objek · Tombol 1–4 preset",
    fallback: "Kanvas 3D dijeda (gerak minimal atau WebGL tidak tersedia). Gunakan Dock Objek di bawah.",
    tLampOn: "Lampu meja hangat dinyalakan", tLampOff: "Lampu meja diredupkan",
    tAudioOn: "Ambien Lo-Fi diputar", tAudioOff: "Ambien Lo-Fi dibisukan",
    tAudioBlock: "Audio diblokir browser — ketuk lagi untuk mengaktifkan",
    tDark: "Suasana Lo-Fi Tengah Malam aktif", tLight: "Suasana Kabut Pagi aktif",
    tReset: "Kamera kembali ke tampilan meja", tGreet: 'Arisu mengangguk: "Selamat datang di ruang kerja tenang!"',
  },
  ja: {
    back: "ライトモードへ戻る", dark: "深夜 Lo-Fi", light: "朝霧の書斎",
    presetGroup: "カメラ視点プリセット", pOverview: "全体", pWorkspace: "作業台", pLofi: "Lo-Fi", pWindow: "窓辺",
    tour: "ツアー", tourAria: "ガイド付き展示ツアーを開始",
    lampOn: "デスクランプを消灯", lampOff: "デスクランプを点灯",
    audioOn: "Lo-Fi 雨音をミュート", audioOff: "Lo-Fi 雨音を再生",
    themeDark: "朝霧モードへ切替", themeLight: "ミッドナイト Lo-Fi へ切替",
    reset: "カメラ視点をリセット", explorer: "クイック探索ドック",
    hintShort: "ドラッグ · タップ", hint: "ドラッグで視点移動 · 小物をクリック · キー 1–4 視点",
    fallback: "3Dキャンバスを停止しています（視差効果の軽減またはWebGL非対応）。下のクイックドックからご覧ください。",
    tLampOn: "温かい真鍮ランプを点灯しました", tLampOff: "デスクランプを消灯しました",
    tAudioOn: "Lo-Fi 環境音の再生を開始しました", tAudioOff: "Lo-Fi 環境音をミュートしました",
    tAudioBlock: "音声がブロックされました — もう一度お試しください",
    tDark: "ミッドナイト Lo-Fi モード", tLight: "朝霧の書斎モード",
    tReset: "カメラを初期視点に戻しました", tGreet: "アリスがお辞儀しました：「静かな書斎へようこそ！」",
  },
} satisfies Record<Locale, Record<string, string>>;

const ICON_BTN =
  "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border shadow-sm transition-colors duration-150";

export function DeskExperience({ locale }: { locale: Locale }) {
  const copy = DESK_COPY[locale];
  const [isDark, setIsDark] = useState(true);
  const [lampOn, setLampOn] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [selectedPropId, setSelectedPropId] = useState<DeskPropId | null>(null);
  const [hoveredPropId, setHoveredPropId] = useState<DeskPropId | null>(null);
  const [cameraPreset, setCameraPreset] = useState<DeskCameraPreset>("overview");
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
    audioRef.current?.setMode(isDark);
  }, [isDark]);

  useEffect(() => () => {
    audioRef.current?.dispose();
    audioRef.current = null;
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
    try { localStorage.setItem("abyan-theme", next ? "dark" : "light"); } catch { /* restricted storage */ }
    setIsDark(next);
    showSpatialToast(next ? copy.tDark : copy.tLight);
  }, [copy.tDark, copy.tLight]);

  const toggleAudio = useCallback(async () => {
    if (!audioRef.current) audioRef.current = createDeskLofiAudio(isDark);
    const ctrl = audioRef.current;
    if (ctrl.isPlaying()) {
      ctrl.stop();
      setAudioPlaying(false);
      showSpatialToast(copy.tAudioOff);
      return;
    }
    ctrl.setMode(isDark);
    const ok = await ctrl.start();
    setAudioPlaying(ok);
    showSpatialToast(ok ? copy.tAudioOn : copy.tAudioBlock);
  }, [copy.tAudioBlock, copy.tAudioOff, copy.tAudioOn, isDark]);

  const selectCameraPreset = useCallback((preset: DeskCameraPreset) => {
    setSelectedPropId(null);
    setCameraPreset(preset);
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedPropId(null);
    setCameraPreset("overview");
    setResetToken((prev) => prev + 1);
    showSpatialToast(copy.tReset);
  }, [copy.tReset]);

  const handleStepProp = useCallback((delta: -1 | 1) => {
    setSelectedPropId((current) => {
      if (DRAWER_PROPS.length === 0) return null;
      const idx = DRAWER_PROPS.findIndex((prop) => prop.id === current);
      const nextIdx = idx === -1 ? 0 : (idx + delta + DRAWER_PROPS.length) % DRAWER_PROPS.length;
      return DRAWER_PROPS[nextIdx]?.id ?? null;
    });
  }, []);

  const handlePrevProp = useCallback(() => handleStepProp(-1), [handleStepProp]);
  const handleNextProp = useCallback(() => handleStepProp(1), [handleStepProp]);
  const handleCloseDrawer = useCallback(() => setSelectedPropId(null), []);
  const handleStartTour = useCallback(() => {
    const first = DRAWER_PROPS[0];
    if (first) setSelectedPropId((prev) => prev ?? first.id);
  }, []);

  useEffect(() => {
    if (selectedPropId !== null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable)) return;
      const preset = KEY_PRESET_MAP[event.key];
      if (preset) selectCameraPreset(preset);
      else if (event.key === "0") handleResetView();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleResetView, selectCameraPreset, selectedPropId]);

  const handleSelectProp = useCallback((id: DeskPropId) => {
    switch (DESK_PROPS[id].kind) {
      case "drawer": setSelectedPropId(id); break;
      case "toggle-lamp": toggleLamp(); break;
      case "toggle-audio": void toggleAudio(); break;
      case "toggle-theme": toggleTheme(); break;
      case "greet": setFigurineNodToken((prev) => prev + 1); showSpatialToast(copy.tGreet); break;
    }
  }, [copy.tGreet, toggleAudio, toggleLamp, toggleTheme]);

  const selectedProp = selectedPropId ? DESK_PROPS[selectedPropId] : null;
  const hoveredLabel = hoveredPropId ? DESK_PROPS[hoveredPropId].label[locale] : null;
  const drawerIdx = selectedPropId ? DRAWER_PROPS.findIndex((prop) => prop.id === selectedPropId) : -1;
  const tourPosition =
    drawerIdx >= 0 ? `${String(drawerIdx + 1).padStart(2, "0")} / ${String(DRAWER_PROPS.length).padStart(2, "0")}` : undefined;
  const presetLabels: Record<DeskCameraPreset, string> = {
    overview: copy.pOverview, workspace: copy.pWorkspace, lofi: copy.pLofi, window: copy.pWindow,
  };
  const activeTone = "border-matcha bg-surface text-matcha";
  const idleTone = "border-hairline bg-rail/90 text-muted hover:text-ink";
  const actionTone = "border-hairline bg-rail/90 text-ink hover:border-matcha hover:text-matcha";

  return (
    <section className="relative h-[calc(100dvh-65px)] min-h-[540px] w-full overflow-hidden bg-canvas lg:h-dvh">
      <div className="absolute inset-0">
        <DeskSceneLoader
          locale={locale} isDark={isDark} lampOn={lampOn} audioPlaying={audioPlaying}
          selectedPropId={selectedPropId} cameraPreset={cameraPreset} resetToken={resetToken}
          figurineNodToken={figurineNodToken} onSelectProp={handleSelectProp}
          onHoverProp={setHoveredPropId} onModeFallback={setIsFallback}
        />
      </div>

      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-2 p-3 sm:p-4">
        <div className="pointer-events-auto flex items-center gap-2">
          <Link href={`/${locale}`} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-hairline bg-rail/90 px-3.5 text-xs font-medium text-ink shadow-sm transition-colors duration-150 hover:border-matcha hover:text-matcha">
            <ArrowLeft className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{copy.back}</span>
          </Link>
          <div className="hidden min-h-[44px] items-center gap-2 rounded-full border border-hairline bg-rail/90 px-3.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted shadow-sm sm:inline-flex">
            <span className={`h-1.5 w-1.5 rounded-full ${isDark ? "bg-matcha" : "bg-camellia"}`} aria-hidden="true" />
            <span>{isDark ? copy.dark : copy.light}</span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <div role="group" aria-label={copy.presetGroup} className="hidden min-h-[44px] items-center rounded-full border border-hairline bg-rail/90 p-1 shadow-sm md:inline-flex">
            {CAMERA_PRESETS.map((preset) => {
              const active = selectedPropId === null && cameraPreset === preset;
              return (
                <button key={preset} type="button" onClick={() => selectCameraPreset(preset)} aria-pressed={active} className={`inline-flex min-h-[38px] items-center rounded-full px-3 font-mono text-[11px] transition-colors duration-150 ${active ? "bg-matcha font-medium text-on-matcha" : "text-muted hover:text-ink"}`}>
                  {presetLabels[preset]}
                </button>
              );
            })}
          </div>
          <button type="button" onClick={handleStartTour} aria-label={copy.tourAria} className={`hidden min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full border px-3 font-mono text-[11px] shadow-sm transition-colors duration-150 sm:inline-flex ${selectedPropId !== null ? activeTone : actionTone}`}>
            <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden xl:inline">{copy.tour}</span>
          </button>
          <button type="button" onClick={toggleLamp} aria-pressed={lampOn} aria-label={lampOn ? copy.lampOn : copy.lampOff} className={`${ICON_BTN} ${lampOn ? activeTone : idleTone}`}>
            <LampDesk className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => void toggleAudio()} aria-pressed={audioPlaying} aria-label={audioPlaying ? copy.audioOn : copy.audioOff} className={`${ICON_BTN} ${audioPlaying ? activeTone : idleTone}`}>
            {audioPlaying ? <Volume2 className="h-4 w-4" aria-hidden="true" /> : <VolumeX className="h-4 w-4" aria-hidden="true" />}
          </button>
          <button type="button" onClick={toggleTheme} aria-pressed={isDark} aria-label={isDark ? copy.themeDark : copy.themeLight} className={`${ICON_BTN} ${actionTone}`}>
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>
          <button type="button" onClick={handleResetView} aria-label={copy.reset} className={`${ICON_BTN} ${actionTone}`}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {isFallback ? (
        <div role="status" className="pointer-events-auto absolute inset-x-4 top-20 z-20 mx-auto max-w-xl rounded-xl border border-camellia/35 bg-rail/95 px-4 py-2.5 text-center text-xs text-ink shadow-md">
          {copy.fallback}
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 px-3 pb-3 sm:px-4 sm:pb-4">
        <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-hairline bg-rail/92 px-3.5 py-1.5 font-mono text-[11px] text-ink shadow-sm sm:text-xs">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${hoveredLabel ? "bg-matcha" : "bg-muted/70"}`} aria-hidden="true" />
          {hoveredLabel ? <span className="whitespace-nowrap">{hoveredLabel}</span> : (
            <><span className="whitespace-nowrap sm:hidden">{copy.hintShort}</span><span className="hidden whitespace-nowrap sm:inline">{copy.hint}</span></>
          )}
        </div>

        <nav aria-label={copy.explorer} className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-full border border-hairline bg-rail/92 p-1.5 shadow-lg backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:gap-1 lg:p-1 2xl:gap-1.5 2xl:p-1.5">
          {DESK_PROP_LIST.map((prop) => {
            const isSelected = selectedPropId === prop.id;
            const isActive = (prop.kind === "toggle-lamp" && lampOn) || (prop.kind === "toggle-audio" && audioPlaying) || (prop.kind === "toggle-theme" && isDark);
            const pillTone = isSelected
              ? "border-matcha bg-matcha text-on-matcha"
              : isActive
                ? "border-matcha bg-surface text-matcha hover:border-matcha"
                : "border-hairline bg-surface text-ink hover:border-matcha hover:text-matcha";
            return (
              <button key={prop.id} type="button" onClick={() => handleSelectProp(prop.id)} aria-pressed={prop.kind === "drawer" ? isSelected : isActive} className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[11px] transition-colors duration-150 lg:gap-1 lg:px-2 lg:text-[10.5px] 2xl:gap-1.5 2xl:px-2.5 2xl:text-[11px] ${pillTone}`}>
                <span className="font-tabular opacity-75">{prop.index}</span>
                <span>{prop.shortLabel[locale]}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <DeskPropDrawer
        prop={selectedProp} locale={locale} onClose={handleCloseDrawer}
        onPrev={handlePrevProp} onNext={handleNextProp} tourPosition={tourPosition}
      />
    </section>
  );
}
