"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { showSpatialToast } from "./spatial-toast";

interface CopyInlineButtonProps {
  value: string;
  toastText: string;
  ariaLabel: string;
  label?: string;
  className?: string;
}

export function CopyInlineButton({
  value,
  toastText,
  ariaLabel,
  label,
  className = "",
}: CopyInlineButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      showSpatialToast(toastText);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      showSpatialToast(value);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel}
      className={`craft-interactive inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full border border-hairline bg-canvas px-3 text-xs font-medium text-muted hover:border-matcha hover:text-matcha ${className}`}
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-matcha" aria-hidden="true" />
      ) : (
        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {label ? <span>{label}</span> : null}
    </button>
  );
}
