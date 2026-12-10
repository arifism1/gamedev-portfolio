import { commitUrl, fmtDate, repoPath, seedGroups } from "@/lib/data";
import type { LoadedGame } from "@/lib/types";

const fmtLoad = (x: number) => x.toFixed(2);

/** Where the numbers on a study page came from: machine, runtime, commit, time and seeds, from the raw files. */
export default function RunCard({ slug, data }: { slug: string; data: LoadedGame }) {
  const { runs, summary } = data;
  const seeds = summary ? seedGroups(summary.seeds) : [];
  return (
    <aside className="runcard" aria-labelledby="runcard-title">
      <h2 id="runcard-title">Benchmark run</h2>
      <dl>
        {runs && (
          <>
            <div>
              <dt>Machine</dt>
              <dd>
                {runs.cpus.join(", ")}
                {runs.cores.length ? `, ${runs.cores.join("/")} cores` : ""}
              </dd>
            </div>
            <div>
              <dt>Runtime</dt>
              <dd>{runs.runtimes.join(", ")}</dd>
            </div>
            {runs.renderers.length > 0 && (
              <div>
                <dt>GPU</dt>
                <dd>{runs.renderers.join(", ")}</dd>
              </div>
            )}
            <div>
              <dt>Code</dt>
              <dd className="runcard__shas">
                {runs.gitShas.map((sha) => (
                  <a key={sha} href={commitUrl(slug, sha)}>
                    <code>{sha}</code>
                  </a>
                ))}
              </dd>
            </div>
            {runs.firstRun && (
              <div>
                <dt>Ran</dt>
                <dd>
                  {fmtDate(runs.firstRun)}
                  {runs.lastRun && runs.lastRun.slice(0, 16) !== runs.firstRun.slice(0, 16)
                    ? ` to ${fmtDate(runs.lastRun).slice(11)}`
                    : ""}
                </dd>
              </div>
            )}
            {runs.load1 && (
              <div>
                <dt>Load average</dt>
                <dd>
                  {fmtLoad(runs.load1.min)} to {fmtLoad(runs.load1.max)}
                  <span className="runcard__hint"> (1 min, at each file&rsquo;s start)</span>
                </dd>
              </div>
            )}
          </>
        )}
        {seeds.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd>{s.values}</dd>
          </div>
        ))}
        <div>
          <dt>Files</dt>
          <dd className="runcard__files">
            <a href={repoPath(slug, "results/raw")}>
              <code>results/raw</code>
            </a>
            {runs ? <span className="runcard__hint"> ({runs.rawFiles} JSON)</span> : null}
            <a href={`${data.repo}/blob/main/results/summary.json`}>
              <code>results/summary.json</code>
            </a>
          </dd>
        </div>
      </dl>
    </aside>
  );
}
