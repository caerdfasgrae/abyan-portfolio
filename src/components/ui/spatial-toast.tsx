"use client";

import { Check } from "lucide-react";
import { useEffect, useState } from "react";

const TOAST_EVENT = "abyan:spatial-toast";

export function showSpatialToast(message: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string>(TOAST_EVENT, { detail: message }));
}

export function SpatialToastViewport() {
  const [toast, setToast] = useState<{ id: number; message: string; open: boolean } | null>(null);

  useEffect(() => {
    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    let clearTimer: ReturnType<typeof setTimeout> | undefined;

    const handleToast = (e: Event) => {
      const msg = (e as CustomEvent<string>).detail;
      if (!msg) return;
      if (hideTimer) clearTimeout(hideTimer);
      if (clearTimer) clearTimeout(clearTimer);

      const id = Date.now();
      setToast({ id, message: msg, open: true });
      hideTimer = setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? { ...prev, open: false } : prev));
      }, 2200);
      clearTimer = setTimeout(() => {
        setToast((prev) => (prev && prev.id === id ? null : prev));
      }, 2500);
    };

    window.addEventListener(TOAST_EVENT, handleToast);
    return () => {
      window.removeEventListener(TOAST_EVENT, handleToast);
      if (hideTimer) clearTimeout(hideTimer);
      if (clearTimer) clearTimeout(clearTimer);
    };
  }, []);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print pointer-events-none fixed top-20 left-1/2 z-50 -translate-x-1/2 transition-transform duration-200 md:translate-x-[calc(-50%+var(--desk-toast-shift,0px))]"
    >
      <div
        className={`inline-flex items-center gap-2.5 rounded-full border border-hairline bg-stage px-4 py-2.5 text-xs font-medium text-stage-ink shadow-xl transition-[transform,opacity] duration-200 ease-out ${
          toast.open
            ? "translate-y-0 scale-100 opacity-100"
            : "-translate-y-2 scale-95 opacity-0"
        }`}
      >
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-stage-matcha text-[#132322]">
          <Check className="h-3 w-3" aria-hidden="true" />
        </span>
        <span className="font-mono">{toast.message}</span>
      </div>
    </div>
  );
}
