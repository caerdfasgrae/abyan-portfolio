import type { Locale } from "@/i18n";
import { ArisuInteractivePreview } from "./arisu-interactive-preview";
import { CelenganInteractivePreview } from "./celengan-interactive-preview";

export function CelenganDevicePreview({ locale = "en" }: { locale?: Locale }) {
  return <CelenganInteractivePreview locale={locale} />;
}

export function ArisuDevicePreview({ locale = "en" }: { locale?: Locale }) {
  return <ArisuInteractivePreview locale={locale} />;
}
