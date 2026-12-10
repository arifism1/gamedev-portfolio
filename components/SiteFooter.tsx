import { STUDIES, SITE } from "@/content/studies";
import { repoUrl } from "@/lib/data";

export default function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap footer__inner">
        <div>
          <p>{SITE.footer}</p>
          <p className="footer__muted">
            Every measured value on this site is read at build time from each repository&rsquo;s{" "}
            <code>results/summary.json</code> and the metadata in its <code>results/raw</code> files.
          </p>
        </div>
        <ul>
          {STUDIES.map((s) => (
            <li key={s.slug}>
              <a href={repoUrl(s.slug)}>github.com/arifism1/{s.slug}</a>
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
