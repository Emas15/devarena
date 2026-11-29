/** Pixel-friendly traveler for the roadmap world map. */
export function JourneyTraveler({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 56"
      width="48"
      height="56"
      className={className}
      aria-hidden
    >
      {/* Soft shadow */}
      <ellipse cx="24" cy="52" rx="12" ry="3.5" fill="rgba(16,12,10,0.28)" />
      {/* Body cloak */}
      <path
        d="M14 24 C14 18 18 14 24 14 C30 14 34 18 34 24 L36 42 C36 46 31 48 24 48 C17 48 12 46 12 42 Z"
        fill="var(--accent)"
      />
      {/* Inner tunic */}
      <path
        d="M19 26 L29 26 L30 42 C30 44 27 45 24 45 C21 45 18 44 18 42 Z"
        fill="var(--accent-foreground)"
        opacity="0.9"
      />
      {/* Head */}
      <circle cx="24" cy="12" r="8" fill="#f0c9a0" />
      {/* Hair / hood peak */}
      <path
        d="M16 12 C16 6 20 3 24 3 C28 3 32 6 32 12 C29 9 26 8 24 8 C22 8 19 9 16 12 Z"
        fill="var(--panel-ink)"
      />
      {/* Eyes */}
      <circle cx="21" cy="12" r="1.2" fill="var(--panel-ink)" />
      <circle cx="27" cy="12" r="1.2" fill="var(--panel-ink)" />
      {/* Backpack */}
      <rect
        x="30"
        y="26"
        width="8"
        height="12"
        rx="2"
        fill="var(--accent-2)"
      />
      {/* Staff */}
      <rect x="10" y="18" width="2.5" height="28" rx="1" fill="#8b5a2b" />
      <circle cx="11.2" cy="16" r="3" fill="var(--accent)" />
    </svg>
  );
}
