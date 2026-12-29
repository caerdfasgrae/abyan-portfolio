"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { withDeskAssetVersion } from "@/components/desk/desk-asset-version";
import { DeskPropDock, DeskTopBar, DeskUtilityRail, type DeskHudCopy } from "@/components/desk/desk-hud-bars";
import { createDeskLofiAudio, type DeskLofiAudioController } from "@/components/desk/desk-lofi-audio";
import { DeskMonitorPortal } from "@/components/desk/desk-monitor-portal";
import { DeskMonitorScreenUi, type MonitorScreenBounds } from "@/components/desk/desk-monitor-screen-ui";
import { DeskPropDrawer } from "@/components/desk/desk-prop-drawer";
import { DESK_PROP_LIST, DESK_PROPS, type DeskPropId } from "@/components/desk/desk-props";
import { type DeskCameraPreset, DeskSceneLoader } from "@/components/desk/desk-scene-loader";
import {
  CELENGAN_SCREEN_TABS,
  type CelenganScreenTab,
  type MonitorTabId,
  WATCH_SCREEN_MODES,
  type WatchScreenMode,
} from "@/components/desk/desk-screen-textures";
import { DESK_TOUR_STOPS, DeskTourBar } from "@/components/desk/desk-tour-bar";
import { showSpatialToast } from "@/components/ui/spatial-toast";
import type { Locale } from "@/i18n";

const DRAWER_PROPS = DESK_PROP_LIST.filter((prop) => prop.kind === "drawer");
const KEY_PRESET_MAP: Record<string, DeskCameraPreset> = { "1": "overview", "2": "workspace", "3": "lofi", "4": "window" };
const WATCH_IDLE_SLEEP_MS = 20_000;

const COPY: Record<Locale, DeskHudCopy & {
  fallback: string; tLampOn: string; tLampOff: string; tRainOn: string; tRainOff: string;
  tAudioOn: string; tAudioOff: string; tAudioBlock: string; tDark: string; tLight: string; tReset: string;
  tSayHi: string; tCelenganAdded: string; tWatchModePrefix: string;
}> = {
  en: {
    back: "Lite Mode", resume: "Resume (A4)", resumeAria: "Open printable A4 Resume", presetGroup: "Camera presets",
    pOverview: "Overview", pWorkspace: "Desk", pLofi: "Audio", pWindow: "Window",
    tour: "Tour", tourAria: "Start guided desk tour",
    lampOn: "Turn desk lamp off", lampOff: "Turn desk lamp on",
    rainOn: "Pause window rain", rainOff: "Resume window rain",
    audioOn: "Mute Lo-Fi & rain", audioOff: "Play Lo-Fi & rain",
    themeDark: "Switch to Morning Mist", themeLight: "Switch to Midnight Lo-Fi",
    reset: "Reset camera view", shortcutsTitle: "Keyboard Shortcuts", shortcutsAria: "Toggle keyboard shortcuts", closeShortcuts: "Close keyboard shortcuts",
    featuredLabel: "Featured Projects", profileLabel: "About & Resume",
    dockAria: "Desk object explorer", utilityAria: "Desk environment controls",
    hintShort: "Drag · Tap prop", hint: "Drag to orbit · Click any item on the desk",
    skPresets: "Camera views", skTour: "Guided tour", skStep: "Prev / Next", skReset: "Reset view", skEsc: "Close / Exit",
    fallback: "3D canvas paused (reduced motion or WebGL unavailable). Use the controls below to inspect every project.",
    tLampOn: "Desk lamp turned on", tLampOff: "Desk lamp turned off",
    tRainOn: "Window rain enabled", tRainOff: "Window rain paused",
    tAudioOn: "Lo-Fi & rain playing", tAudioOff: "Lo-Fi & rain muted",
    tAudioBlock: "Audio blocked by browser — tap again to play",
    tDark: "Midnight Lo-Fi active", tLight: "Morning Mist active", tReset: "Camera reset to overview",
    tSayHi: "Hi, I'm Arisu — welcome to Abyan's portfolio desk.",
    tCelenganAdded: "Simulated +Rp 50rb updated on 3D phone",
    tWatchModePrefix: "Bip Max",
  },
  id: {
    back: "Mode Ringan", resume: "CV (A4)", resumeAria: "Buka CV A4 siap cetak", presetGroup: "Sudut kamera",
    pOverview: "Semua", pWorkspace: "Meja", pLofi: "Audio", pWindow: "Jendela",
    tour: "Tur", tourAria: "Mulai tur meja 3D",
    lampOn: "Matikan lampu meja", lampOff: "Nyalakan lampu meja",
    rainOn: "Jeda hujan jendela", rainOff: "Nyalakan hujan jendela",
    audioOn: "Matikan audio Lo-Fi & hujan", audioOff: "Putar audio Lo-Fi & hujan",
    themeDark: "Ganti ke Mode Terang", themeLight: "Ganti ke Mode Gelap",
    reset: "Reset kamera", shortcutsTitle: "Pintasan Keyboard", shortcutsAria: "Lihat pintasan keyboard", closeShortcuts: "Tutup pintasan keyboard",
    featuredLabel: "Proyek Utama", profileLabel: "Profil & CV",
    dockAria: "Navigasi objek meja", utilityAria: "Kontrol suasana meja",
    hintShort: "Geser · Ketuk objek", hint: "Geser untuk putar · Klik objek di meja",
    skPresets: "Sudut kamera", skTour: "Tur singkat", skStep: "Seb. / Ber.", skReset: "Reset kamera", skEsc: "Tutup / Keluar",
    fallback: "Tampilan 3D dijeda (gerak minimal atau WebGL tidak tersedia). Gunakan tombol di bawah untuk lihat proyek.",
    tLampOn: "Lampu meja nyala", tLampOff: "Lampu meja mati",
    tRainOn: "Hujan jendela aktif", tRainOff: "Hujan jendela dijeda",
    tAudioOn: "Audio Lo-Fi & hujan diputar", tAudioOff: "Audio Lo-Fi & hujan dimatikan",
    tAudioBlock: "Audio tertahan browser — ketuk lagi untuk memutar",
    tDark: "Mode Gelap aktif", tLight: "Mode Terang aktif", tReset: "Kamera kembali ke awal",
    tSayHi: "Halo, aku Arisu! Selamat datang di meja portofolio Abyan.",
    tCelenganAdded: "Simulasi +Rp 50rb tampil di layar HP 3D",
    tWatchModePrefix: "Bip Max",
  },
  ja: {
    back: "ライト版", resume: "履歴書 (A4)", resumeAria: "印刷用A4履歴書を開く", presetGroup: "カメラ視点",
    pOverview: "全体", pWorkspace: "作業台", pLofi: "オーディオ", pWindow: "窓辺",
    tour: "ツアー", tourAria: "ガイドツアーを開始",
    lampOn: "デスクランプを消灯", lampOff: "デスクランプを点灯",
    rainOn: "窓の雨を停止", rainOff: "窓の雨を表示",
    audioOn: "Lo-Fi・雨音をミュート", audioOff: "Lo-Fi・雨音を再生",
    themeDark: "ライトモードへ切替", themeLight: "ダークモードへ切替",
    reset: "カメラ視点をリセット", shortcutsTitle: "キーボード操作", shortcutsAria: "キーボード操作を表示", closeShortcuts: "キーボード操作を閉じる",
    featuredLabel: "主要プロジェクト", profileLabel: "プロフィール・資料",
    dockAria: "デスク項目ナビゲーション", utilityAria: "環境設定",
    hintShort: "ドラッグ · タップ", hint: "ドラッグで視点移動 · クリックで詳細を表示",
    skPresets: "カメラ切替", skTour: "ガイドツアー", skStep: "前へ / 次へ", skReset: "視点リセット", skEsc: "閉じる / 終了",
    fallback: "3D表示を停止しています（視差効果の軽減またはWebGL非対応）。下のボタンから各作品をご覧ください。",
    tLampOn: "デスクランプを点灯しました", tLampOff: "デスクランプを消灯しました",
    tRainOn: "窓の雨を表示しました", tRainOff: "窓の雨を停止しました",
    tAudioOn: "Lo-Fi・雨音を再生しています", tAudioOff: "Lo-Fi・雨音をミュートしました",
    tAudioBlock: "音声がブロックされました — もう一度タップしてください",
    tDark: "ダークモード", tLight: "ライトモード", tReset: "カメラを全体視点に戻しました",
    tSayHi: "こんにちは、Arisuです。Abyanのポートフォリオデスクへようこそ。",
    tCelenganAdded: "+Rp 50rb のシミュレーションを3D画面へ反映しました",
    tWatchModePrefix: "Bip Max",
  },
};

const WATCH_MODE_NAMES: Record<WatchScreenMode, Record<Locale, string>> = {
  awake: { en: "Awake", id: "Aktif", ja: "起動中" },
  sleepy: { en: "Sleepy", id: "Tidur", ja: "スリープ" },
  app: { en: "Zepp OS App", id: "Aplikasi Zepp OS", ja: "Zepp OS アプリ" },
  mic: { en: "Mic Test (WIP)", id: "Uji Mic (WIP)", ja: "マイク検証 (WIP)" },
};

export function DeskExperience({ locale }: { locale: Locale }) {
  const copy = COPY[locale];
  const [isDark, setIsDark] = useState(true);
  const [lampOn, setLampOn] = useState(true);
  const [rainEnabled, setRainEnabled] = useState(true);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [selectedPropId, setSelectedPropId] = useState<DeskPropId | null>(null);
  const [monitorTab, setMonitorTab] = useState<MonitorTabId>("overview");
  const [monitorPortalOpen, setMonitorPortalOpen] = useState(false);
  const [monitorScreenBounds, setMonitorScreenBounds] = useState<MonitorScreenBounds | null>(null);
  const [, setHoveredPropId] = useState<DeskPropId | null>(null);
  const [cameraPreset, setCameraPreset] = useState<DeskCameraPreset>("overview");
  const [resetToken, setResetToken] = useState(0);
  const [figurineNodToken, setFigurineNodToken] = useState(0);
  const [watchMode, setWatchMode] = useState<WatchScreenMode>("awake");
  const [celenganTab, setCelenganTab] = useState<CelenganScreenTab>("dashboard");
  const [celenganBonus, setCelenganBonus] = useState(0);
  const [celenganPulseToken, setCelenganPulseToken] = useState(0);
  const [isFallback, setIsFallback] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [showLegend, setShowLegend] = useState(false);
  const [tourStep, setTourStep] = useState<number | null>(null);

  const audioRef = useRef<DeskLofiAudioController | null>(null);
  const greetingAudioRef = useRef<HTMLAudioElement | null>(null);
  const audioDesiredRef = useRef(true);
  const watchModeRef = useRef<WatchScreenMode>("awake");
  const watchAutoSleptRef = useRef(false);
  const selectedPropRef = useRef<DeskPropId | null>(null);
  const monitorPortalOpenRef = useRef(false);

  watchModeRef.current = watchMode;
  selectedPropRef.current = selectedPropId;
  monitorPortalOpenRef.current = monitorPortalOpen;

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("abyan-theme");
    } catch {
      saved = null;
    }
    const wantDark = saved !== "light";
    document.documentElement.classList.toggle("dark", wantDark);
    setIsDark(wantDark);
    setLampOn(wantDark);

    const syncTheme = () => {
      const dark = document.documentElement.classList.contains("dark");
      setIsDark(dark);
    };
    const obs = new MutationObserver(syncTheme);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => { audioRef.current?.setMode(isDark); }, [isDark]);
  useEffect(() => { audioRef.current?.setSpatialFocus(cameraPreset); }, [cameraPreset]);

  // Default Lo-Fi + rain ON: try immediately on mount, and synchronously arm first-gesture unlock listeners
  useEffect(() => {
    let cancelled = false;
    let unlocked = false;
    if (!audioRef.current) audioRef.current = createDeskLofiAudio(isDark);
    const ctrl = audioRef.current;

    const tryStart = async () => {
      if (cancelled || !audioDesiredRef.current) return false;
      const ok = await ctrl.start();
      if (!cancelled && audioDesiredRef.current) setAudioPlaying(ok);
      return ok;
    };

    const removeUnlock = () => {
      window.removeEventListener("pointerdown", onFirstGesture, true);
      window.removeEventListener("keydown", onFirstGesture, true);
      window.removeEventListener("touchstart", onFirstGesture, true);
    };
    const onFirstGesture = (e: Event) => {
      if (cancelled || unlocked || !audioDesiredRef.current || ctrl.isPlaying()) {
        removeUnlock();
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('[data-audio-toggle="true"]')) return;
      void tryStart().then((ok) => {
        if (ok) {
          unlocked = true;
          removeUnlock();
        }
      });
    };

    window.addEventListener("pointerdown", onFirstGesture, { capture: true, passive: true });
    window.addEventListener("keydown", onFirstGesture, { capture: true });
    window.addEventListener("touchstart", onFirstGesture, { capture: true, passive: true });

    void tryStart().then((ok) => {
      if (ok && !cancelled) {
        unlocked = true;
        removeUnlock();
      }
    });

    return () => {
      cancelled = true;
      removeUnlock();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-transition Bip Max from Awake -> Sleepy in Dark Mode after >20s idle
  useEffect(() => {
    if (!isDark) {
      if (watchAutoSleptRef.current) {
        watchAutoSleptRef.current = false;
        setWatchMode("awake");
      }
      return;
    }

    let timer: number | null = null;
    const scheduleSleep = () => {
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (watchModeRef.current === "awake") {
          watchAutoSleptRef.current = true;
          setWatchMode("sleepy");
        }
      }, WATCH_IDLE_SLEEP_MS);
    };

    const onActivity = () => {
      if (watchAutoSleptRef.current && watchModeRef.current === "sleepy") {
        watchAutoSleptRef.current = false;
        setWatchMode("awake");
      }
      scheduleSleep();
    };

    scheduleSleep();
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity);
    return () => {
      if (timer !== null) window.clearTimeout(timer);
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
    };
  }, [isDark]);

  useEffect(() => () => {
    audioRef.current?.dispose();
    audioRef.current = null;
    if (greetingAudioRef.current) {
      greetingAudioRef.current.pause();
      greetingAudioRef.current = null;
    }
  }, []);

  const toggleLamp = useCallback(() => {
    setLampOn((prev) => { showSpatialToast(!prev ? copy.tLampOn : copy.tLampOff); return !prev; });
  }, [copy.tLampOff, copy.tLampOn]);

  const toggleRain = useCallback(() => {
    setRainEnabled((prev) => { showSpatialToast(!prev ? copy.tRainOn : copy.tRainOff); return !prev; });
  }, [copy.tRainOff, copy.tRainOn]);

  const toggleTheme = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("abyan-theme", next ? "dark" : "light"); } catch { /* noop */ }
    setIsDark(next);
    setLampOn(next);
    showSpatialToast(next ? copy.tDark : copy.tLight);
  }, [copy.tDark, copy.tLight]);

  const toggleAudio = useCallback(async () => {
    if (!audioRef.current) audioRef.current = createDeskLofiAudio(isDark);
    const ctrl = audioRef.current;
    if (ctrl.isPlaying()) {
      audioDesiredRef.current = false;
      ctrl.stop();
      if (greetingAudioRef.current) greetingAudioRef.current.pause();
      setAudioPlaying(false);
      showSpatialToast(copy.tAudioOff);
      return;
    }
    audioDesiredRef.current = true;
    ctrl.setMode(isDark);
    const ok = await ctrl.start();
    setAudioPlaying(ok);
    showSpatialToast(ok ? copy.tAudioOn : copy.tAudioBlock);
  }, [copy.tAudioBlock, copy.tAudioOff, copy.tAudioOn, isDark]);

  // Always play Arisu greeting on explicit Say Hi click, independent of ambient Lo-Fi mute state
  const triggerSayHi = useCallback(() => {
    setFigurineNodToken((p) => p + 1);
    showSpatialToast(copy.tSayHi);
    try {
      if (!greetingAudioRef.current) {
        const el = new Audio(withDeskAssetVersion("/audio/arisu-greeting.mp3"));
        el.preload = "none";
        el.volume = 0.82;
        greetingAudioRef.current = el;
      }
      const el = greetingAudioRef.current;
      el.volume = 0.82;
      el.currentTime = 0;
      void el.play().catch(() => {});
    } catch {
      // Ignore playback errors safely
    }
  }, [copy.tSayHi]);

  const handleChangeWatchMode = useCallback((mode: WatchScreenMode, announce = false) => {
    watchAutoSleptRef.current = false;
    setWatchMode(mode);
    if (announce) showSpatialToast(`${copy.tWatchModePrefix}: ${WATCH_MODE_NAMES[mode][locale]}`);
  }, [copy.tWatchModePrefix, locale]);

  const handleChangeCelenganTab = useCallback((tab: CelenganScreenTab) => {
    setCelenganTab(tab);
  }, []);

  const handleSimulateCelenganAdd = useCallback(() => {
    setCelenganBonus((prev) => prev + 50_000);
    setCelenganPulseToken((p) => p + 1);
    showSpatialToast(copy.tCelenganAdded);
  }, [copy.tCelenganAdded]);

  const selectCameraPreset = useCallback((preset: DeskCameraPreset) => {
    setTourStep(null);
    setMonitorPortalOpen(false);
    setMonitorScreenBounds(null);
    setSelectedPropId(null);
    setCameraPreset(preset);
  }, []);

  const handleResetView = useCallback(() => {
    setTourStep(null);
    setMonitorPortalOpen(false);
    setMonitorScreenBounds(null);
    setSelectedPropId(null);
    setCameraPreset("overview");
    setResetToken((p) => p + 1);
    showSpatialToast(copy.tReset);
  }, [copy.tReset]);

  const handleStepProp = useCallback((delta: -1 | 1) => {
    setMonitorPortalOpen(false);
    setSelectedPropId((cur) => {
      if (DRAWER_PROPS.length === 0) return null;
      const idx = DRAWER_PROPS.findIndex((p) => p.id === cur);
      return DRAWER_PROPS[idx === -1 ? 0 : (idx + delta + DRAWER_PROPS.length) % DRAWER_PROPS.length]?.id ?? null;
    });
  }, []);

  const handleSelectProp = useCallback((id: DeskPropId) => {
    setShowHint(false);
    setTourStep(null);
    const alreadyFocused = selectedPropRef.current === id;

    if (id === "DESK_MONITOR_ARISU") {
      // Zoom into the 3D monitor first; fullscreen modal opens only on explicit CTA click
      setMonitorPortalOpen(false);
      setSelectedPropId(id);
      return;
    }

    if (id === "DESK_FIGURINE_ARISU") {
      triggerSayHi();
      setMonitorPortalOpen(false);
      setMonitorScreenBounds(null);
      setSelectedPropId(id);
      return;
    }

    if (alreadyFocused && id === "DESK_WATCH_AMAZFIT") {
      const nextIdx = (WATCH_SCREEN_MODES.indexOf(watchModeRef.current) + 1) % WATCH_SCREEN_MODES.length;
      const nextMode = WATCH_SCREEN_MODES[nextIdx] ?? "awake";
      handleChangeWatchMode(nextMode, true);
      return;
    }

    if (alreadyFocused && id === "DESK_PHONE_CELENGAN") {
      setCelenganTab((cur) => {
        const nextIdx = (CELENGAN_SCREEN_TABS.indexOf(cur) + 1) % CELENGAN_SCREEN_TABS.length;
        return CELENGAN_SCREEN_TABS[nextIdx] ?? "dashboard";
      });
      return;
    }

    setMonitorPortalOpen(false);
    setMonitorScreenBounds(null);
    const spec = DESK_PROPS[id];
    switch (spec.kind) {
      case "drawer": setSelectedPropId(id); break;
      case "toggle-lamp": toggleLamp(); break;
      case "toggle-audio": void toggleAudio(); break;
      case "toggle-theme": toggleTheme(); break;
      case "greet": triggerSayHi(); setSelectedPropId(id); break;
    }
  }, [handleChangeWatchMode, toggleAudio, toggleLamp, toggleTheme, triggerSayHi]);

  const handleStartTour = useCallback(() => {
    setShowHint(false);
    setShowLegend(false);
    setMonitorPortalOpen(false);
    setSelectedPropId(null);
    setTourStep(0);
  }, []);

  const handleTourStep = useCallback((delta: -1 | 1) => {
    setTourStep((cur) => {
      const next = ((cur ?? 0) + delta + DESK_TOUR_STOPS.length) % DESK_TOUR_STOPS.length;
      const stop = DESK_TOUR_STOPS[next];
      if (stop) setCameraPreset(stop.preset);
      return next;
    });
  }, []);

  const handleTourInspect = useCallback(() => {
    if (tourStep === null) return;
    const stop = DESK_TOUR_STOPS[tourStep];
    setTourStep(null);
    if (stop?.propId) {
      setMonitorPortalOpen(false);
      setSelectedPropId(stop.propId);
    }
  }, [tourStep]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable)) return;
      if (event.key === "Escape") {
        setShowLegend(false);
        if (monitorPortalOpenRef.current) {
          setMonitorPortalOpen(false);
          return;
        }
        setTourStep(null);
        setSelectedPropId(null);
        return;
      }
      if (event.key === "?") { setShowLegend((v) => !v); return; }
      if (tourStep !== null) {
        if (event.key === "ArrowLeft") { event.preventDefault(); handleTourStep(-1); }
        else if (event.key === "ArrowRight") { event.preventDefault(); handleTourStep(1); }
        return;
      }
      if (selectedPropId !== null) return;
      const preset = KEY_PRESET_MAP[event.key];
      if (preset) selectCameraPreset(preset);
      else if (event.key === "5" || event.key === "t" || event.key === "T") handleStartTour();
      else if (event.key === "r" || event.key === "R") handleResetView();
      else if (event.key === "ArrowLeft") { event.preventDefault(); handleStepProp(-1); }
      else if (event.key === "ArrowRight") { event.preventDefault(); handleStepProp(1); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleResetView, handleStartTour, handleStepProp, handleTourStep, selectCameraPreset, selectedPropId, tourStep]);

  const activeTourStop = tourStep !== null ? DESK_TOUR_STOPS[tourStep] : null;
  const effectivePropId = activeTourStop ? activeTourStop.propId : selectedPropId;
  const isMonitorFocused = tourStep === null && selectedPropId === "DESK_MONITOR_ARISU";
  const drawerProp = tourStep === null && selectedPropId && selectedPropId !== "DESK_MONITOR_ARISU" ? DESK_PROPS[selectedPropId] : null;
  const drawerIdx = selectedPropId ? DRAWER_PROPS.findIndex((p) => p.id === selectedPropId) : -1;
  const tourPosition = drawerIdx >= 0 ? `${String(drawerIdx + 1).padStart(2, "0")} / ${String(DRAWER_PROPS.length).padStart(2, "0")}` : undefined;

  return (
    <section className="desk-studio-theme relative h-dvh w-full overflow-hidden bg-[var(--desk-bg)] text-[var(--desk-ink)]">
      <div className="absolute inset-0">
        <DeskSceneLoader
          locale={locale}
          isDark={isDark}
          lampOn={lampOn}
          rainEnabled={rainEnabled}
          audioPlaying={audioPlaying}
          selectedPropId={effectivePropId}
          cameraPreset={cameraPreset}
          focusOffsetMode={tourStep !== null || isMonitorFocused ? "center" : "drawer"}
          resetToken={resetToken}
          figurineNodToken={figurineNodToken}
          watchMode={watchMode}
          celenganTab={celenganTab}
          celenganBonus={celenganBonus}
          celenganPulseToken={celenganPulseToken}
          monitorTab={monitorTab}
          onMonitorScreenBounds={setMonitorScreenBounds}
          onSelectProp={handleSelectProp}
          onHoverProp={setHoveredPropId}
          onKeyThock={() => audioRef.current?.playKeyThock()}
          onModeFallback={setIsFallback}
          onFirstInteraction={() => setShowHint(false)}
        />
      </div>

      <DeskTopBar
        locale={locale} copy={copy} isDark={isDark} cameraPreset={cameraPreset}
        selectedPropId={selectedPropId} tourActive={tourStep !== null}
        onSelectPreset={selectCameraPreset} onStartTour={handleStartTour}
      />

      {isFallback ? (
        <div role="status" className="pointer-events-auto absolute inset-x-4 top-20 z-20 mx-auto max-w-lg rounded-xl border border-[var(--desk-border)] bg-[var(--desk-panel)] px-4 py-2.5 text-center text-xs text-[var(--desk-ink)] backdrop-blur-md">
          {copy.fallback}
        </div>
      ) : null}

      {tourStep === null && drawerProp === null && !isMonitorFocused ? (
        <>
          <DeskUtilityRail
            copy={copy} isDark={isDark} lampOn={lampOn} rainEnabled={rainEnabled}
            audioPlaying={audioPlaying} showLegend={showLegend}
            onToggleLamp={toggleLamp} onToggleRain={toggleRain} onToggleTheme={toggleTheme}
            onToggleAudio={() => void toggleAudio()} onReset={handleResetView}
            onToggleLegend={() => setShowLegend((v) => !v)}
          />
          <DeskPropDock
            locale={locale} copy={copy} selectedPropId={selectedPropId}
            hoveredLabel={null} showHint={showHint || showLegend}
            onSelectProp={handleSelectProp}
          />
        </>
      ) : tourStep !== null ? (
        <DeskTourBar
          locale={locale} stepIndex={tourStep}
          onPrev={() => handleTourStep(-1)} onNext={() => handleTourStep(1)}
          onInspect={handleTourInspect} onSkip={() => setTourStep(null)}
        />
      ) : null}

      {/* Zoomed-in interactive 3D monitor screen UI (before opening full-screen modal) */}
      <DeskMonitorScreenUi
        open={isMonitorFocused && !monitorPortalOpen}
        isFallback={isFallback}
        bounds={monitorScreenBounds}
        locale={locale}
        activeTab={monitorTab}
        onChangeTab={setMonitorTab}
        onExpandFull={() => setMonitorPortalOpen(true)}
        onCloseZoom={() => {
          setMonitorScreenBounds(null);
          setSelectedPropId(null);
        }}
        onSelectOtherProp={(id) => {
          setMonitorPortalOpen(false);
          setMonitorScreenBounds(null);
          setSelectedPropId(id);
        }}
      />

      {/* Full-screen portfolio modal opened ONLY by clicking "Click to Explore Full Portfolio" */}
      <DeskMonitorPortal
        open={isMonitorFocused && monitorPortalOpen}
        locale={locale}
        isDark={isDark}
        activeTab={monitorTab}
        onChangeTab={setMonitorTab}
        onClose={() => setMonitorPortalOpen(false)}
        onSelectOtherProp={(id) => {
          setMonitorPortalOpen(false);
          setSelectedPropId(id);
        }}
      />

      <DeskPropDrawer
        prop={drawerProp}
        locale={locale}
        onClose={() => setSelectedPropId(null)}
        onPrev={() => handleStepProp(-1)}
        onNext={() => handleStepProp(1)}
        tourPosition={tourPosition}
        watchMode={watchMode}
        onChangeWatchMode={(mode) => handleChangeWatchMode(mode, false)}
        celenganTab={celenganTab}
        celenganBonus={celenganBonus}
        onChangeCelenganTab={handleChangeCelenganTab}
        onSimulateCelenganAdd={handleSimulateCelenganAdd}
        onTriggerSayHi={triggerSayHi}
      />
    </section>
  );
}
