import { GAMES, SITE } from "@/content/games";
import { repoUrl } from "@/lib/data";

export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap footer__inner">
        <p>{SITE.footer}</p>
        <p className="footer__muted">
          Every number on this site is read from each repository&rsquo;s <code>results/summary.json</code> at build
          time.
        </p>
        <ul>
          {GAMES.map((g) => (
            <li key={g.slug}>
              <a href={repoUrl(g.slug)}>github.com/arifism1/{g.slug}</a>
            </li>
          ))}
          <li>
            <a href={repoUrl("gamedev-portfolio")}>github.com/arifism1/gamedev-portfolio</a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
