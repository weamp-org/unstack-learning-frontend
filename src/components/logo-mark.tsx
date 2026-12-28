/**
 * Unstack Learning symbol: two stacked pages with the top page lifted off.
 * Drawn inline with `currentColor` so it follows the surrounding text colour
 * in light and dark mode without an invert filter.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      className={className}
      fill="currentColor"
    >
      <rect x="7" y="45" width="40" height="10" rx="5" />
      <rect x="7" y="31.5" width="40" height="10" rx="5" />
      <rect
        x="19"
        y="11.5"
        width="38"
        height="10"
        rx="5"
        opacity="0.55"
        transform="rotate(-10 38 16.5)"
      />
    </svg>
  );
}
