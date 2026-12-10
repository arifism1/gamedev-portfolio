import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { gameBySlug } from "@/content/games";
import { STUDIES } from "@/content/studies";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="lost wrap">
      <h1>No page at this address.</h1>
      <p className="lost__text">The link may be old, or the page moved. The studies are here:</p>
      <ul className="lost__list">
        {STUDIES.map((s) => (
          <li key={s.slug} style={{ "--study": gameBySlug(s.slug)?.palette.accent } as CSSProperties}>
            <Link href={`/studies/${s.slug}/`}>{s.title}</Link>
          </li>
        ))}
      </ul>
      <Link className="btn btn--quiet" href="/">
        Back to the overview
      </Link>
    </section>
  );
}
