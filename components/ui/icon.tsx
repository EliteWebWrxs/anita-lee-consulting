/**
 * One inline-SVG icon set (docs/design-spec.md 4.20): 1.75 px stroke, square
 * caps, 20 or 24 px. Icons always come with visible text or an accessible
 * name on their control, so they are aria-hidden.
 */
const PATHS = {
  menu: <path d="M4 8h16M4 16h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  download: <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5.5M12 7.5v.5" />
    </>
  ),
  error: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5v5.5M12 15.5v.5" />
    </>
  ),
  offline: <path d="M3 4l18 16M8.5 16.5a5 5 0 017 0M5 12.5a10 10 0 014.2-2.4M12 9a10 10 0 017 3.5M2 9a14.5 14.5 0 014.3-2.8M11 5a14.5 14.5 0 0111 4M12 20h.01" />,
  play: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" />,
  file: <path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12.5h6M9 16h6" />,
  today: <path d="M4 10.5L12 4l8 6.5V20h-5.5v-6h-5v6H4z" />,
  courses: <path d="M4 5.5h6a2 2 0 012 2V20a2 2 0 00-2-2H4zM20 5.5h-6a2 2 0 00-2 2V20a2 2 0 012-2h6z" />,
  account: (
    <>
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M4.5 20a7.5 7.5 0 0115 0" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
      <path d="M10 9v6l5-3z" fill="currentColor" stroke="none" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4.5" />
      <circle cx="12" cy="12" r="3.75" />
      <path d="M16.75 7.25v.01" />
    </>
  ),
  lock: <path d="M6 10.5h12v9.5H6zM8.5 10.5V8a3.5 3.5 0 017 0v2.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  dash: <path d="M6 12h12" />,
  external: <path d="M13.5 5H19v5.5M19 5l-8 8M17 14v5H5V7h5" />,
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 ${className ?? ""}`}
    >
      {PATHS[name]}
    </svg>
  );
}
