import Link from "next/link";
import type { CSSProperties } from "react";
import { GAMES } from "@/content/games";

export default function SiteHeader() {
  return (
    <header className="topbar">
      <div className="wrap topbar__inner">
        <Link className="topbar__mark" href="/">
          gamedev-portfolio
        </Link>
        <nav aria-label="Games">
          <ul>
            {GAMES.map((g) => (
              <li key={g.slug} style={{ "--accent": g.palette.accent } as CSSProperties}>
                <Link href={`/games/${g.slug}/`}>{g.name}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
