import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { GAMES } from "@/content/games";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="lost wrap">
      <p className="lost__code num" aria-hidden="true">
        404
      </p>
      <h1>This level doesn&rsquo;t exist.</h1>
      <p className="lost__text">The link may be old, or the page moved. Pick a game instead:</p>
      <ul className="lost__games">
        {GAMES.map((g) => (
          <li key={g.slug} style={{ "--accent": g.palette.accent } as CSSProperties}>
            <Link href={`/games/${g.slug}/`}>{g.name}</Link>
          </li>
        ))}
      </ul>
      <Link className="btn btn--ghost" href="/">
        Back to all games
      </Link>
    </section>
  );
}
