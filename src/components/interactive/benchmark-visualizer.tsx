import type { BenchmarkRow } from "@/data/projects.types";
import type { Locale } from "@/i18n";

export function BenchmarkVisualizer({
  locale,
  rows,
}: {
  locale: Locale;
  rows: readonly BenchmarkRow[];
}) {
  return (
    <div className="divide-y divide-hairline rounded border border-hairline bg-surface">
      {rows.map((row) => {
        const clamped = Math.max(8, Math.min(100, row.barPercent ?? 100));
        return (
          <div key={row.value} className="p-5 sm:p-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="text-sm font-semibold text-ink sm:text-base">
                {row.metric[locale]}
              </h3>
              <p className="font-mono text-base font-bold text-accent font-tabular sm:text-lg">
                {row.value}
              </p>
            </div>

            <div
              className="mt-3 h-2 w-full overflow-hidden rounded-[2px] bg-subtle"
              aria-hidden="true"
            >
              <div
                className="h-full origin-left bg-accent"
                style={{ transform: `scaleX(${clamped / 100})` }}
              />
            </div>

            <p className="mt-2.5 text-xs text-muted sm:text-sm">
              {row.note[locale]}
            </p>
          </div>
        );
      })}
    </div>
  );
}
