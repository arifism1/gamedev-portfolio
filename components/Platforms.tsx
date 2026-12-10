import type { Platform } from "@/content/games";

const ICONS: Record<Platform, React.ReactNode> = {
  Desktop: <path d="M2 3h12v8H2zM6 13h4M8 11v2" />,
  Touch: <path d="M5 1.5h6v13H5zM7.5 12.5h1" />,
  VR: <path d="M1.5 5h13v6h-4l-1.5-2h-2L5.5 11h-4z" />,
};

export default function Platforms({ platforms, className }: { platforms: Platform[]; className?: string }) {
  return (
    <ul className={`platforms${className ? ` ${className}` : ""}`} aria-label="Platforms">
      {platforms.map((p) => (
        <li key={p}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
            {ICONS[p]}
          </svg>
          {p}
        </li>
      ))}
    </ul>
  );
}
