import Link from "next/link";

const NAV = [
  ["/#studies", "Studies"],
  ["/#decisions", "Decisions"],
  ["/#method", "Method"],
  ["/figures/", "Figures"],
  ["/#games", "Games"],
] as const;

export default function SiteHeader() {
  return (
    <header className="topbar">
      <div className="wrap topbar__inner">
        <Link className="topbar__mark" href="/">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M2 15h16" stroke="currentColor" strokeWidth="1.5" opacity=".45" />
            <path d="M2 6h16" stroke="#e9b44c" strokeWidth="1.5" strokeDasharray="2 2" />
            <path d="M5 13V9M10 13V8M15 13V10" stroke="currentColor" strokeWidth="2" />
            <circle cx="5" cy="11" r="1.6" fill="currentColor" />
            <circle cx="10" cy="10.5" r="1.6" fill="currentColor" />
            <circle cx="15" cy="11.5" r="1.6" fill="currentColor" />
          </svg>
          Game systems, measured
        </Link>
        <nav aria-label="Site">
          <ul>
            {NAV.map(([href, label]) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
