/**
 * Zero-JS architectural topographic contour SVG rendered immediately on SSR,
 * during WebGL lazy-load (CLS = 0), under prefers-reduced-motion, or on WebGL context loss.
 */
export function MatchaTerraceFallback({ ariaLabel }: { ariaLabel?: string }) {
  return (
    <div
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      role={ariaLabel ? "img" : undefined}
      className="flex h-full w-full items-center justify-center p-4"
    >
      <svg
        viewBox="0 0 420 340"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full max-w-[440px] text-matcha"
      >
        <defs>
          <radialGradient id="matcha-terrace-wash" cx="56%" cy="46%" r="52%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
            <stop offset="58%" stopColor="currentColor" stopOpacity="0.08" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="218" cy="176" rx="188" ry="132" fill="url(#matcha-terrace-wash)" />

        <path
          d="M42 222C84 186 138 194 188 158C236 124 274 78 338 92C374 100 390 132 374 176C356 226 286 266 204 276C124 286 64 260 42 222Z"
          stroke="currentColor"
          strokeOpacity="0.24"
          strokeWidth="1.2"
        />
        <path
          d="M68 214C106 184 152 186 196 156C240 126 276 92 326 106C356 114 366 142 350 176C334 212 276 246 206 254C138 262 88 242 68 214Z"
          stroke="currentColor"
          strokeOpacity="0.34"
          strokeWidth="1.2"
        />
        <path
          d="M96 204C130 180 166 180 206 154C244 128 278 106 314 120C336 128 342 150 328 176C312 204 264 228 208 234C152 240 112 226 96 204Z"
          stroke="currentColor"
          strokeOpacity="0.46"
          strokeWidth="1.35"
        />
        <path
          d="M128 194C154 176 184 174 216 154C248 134 274 122 300 134C316 142 318 158 306 176C292 196 254 212 212 216C170 220 140 210 128 194Z"
          stroke="currentColor"
          strokeOpacity="0.62"
          strokeWidth="1.4"
        />
        <path
          d="M168 182C186 170 206 168 228 154C250 140 268 136 284 146C294 152 294 164 282 174C268 186 242 196 216 198C190 200 174 192 168 182Z"
          fill="currentColor"
          fillOpacity="0.10"
          stroke="currentColor"
          strokeOpacity="0.78"
          strokeWidth="1.5"
        />
        <ellipse
          cx="248"
          cy="158"
          rx="24"
          ry="12"
          transform="rotate(-14 248 158)"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeOpacity="0.85"
          strokeWidth="1.4"
        />
      </svg>
    </div>
  );
}
