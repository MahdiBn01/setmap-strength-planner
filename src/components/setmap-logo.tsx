interface SetmapLogoProps {
  className?: string;
}

export function SetmapLogo({ className }: SetmapLogoProps) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="setmap-logo-bar" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#34D399" />
          <stop offset="1" stopColor="#059669" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="112" fill="#0F1115" />
      <rect x="136" y="316" width="56" height="64" rx="16" fill="#10B981" opacity="0.55" />
      <rect x="228" y="240" width="56" height="140" rx="16" fill="#10B981" opacity="0.8" />
      <rect x="320" y="164" width="56" height="216" rx="16" fill="url(#setmap-logo-bar)" />
      <g fill="#10B981">
        <rect x="164" y="96" width="184" height="36" rx="18" />
        <rect x="132" y="72" width="44" height="84" rx="18" />
        <rect x="336" y="72" width="44" height="84" rx="18" />
      </g>
    </svg>
  );
}
