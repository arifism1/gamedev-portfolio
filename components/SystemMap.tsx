import type { SystemMap as Map } from "@/content/studies";

/** The study's architecture: one core, read by the shipped game on one side and the benchmarks on the other. */
export default function SystemMap({ map, gameName }: { map: Map; gameName: string }) {
  return (
    <figure className="sysmap">
      <div className="sysmap__core">
        <p className="sysmap__head">
          <strong>{map.core.name}</strong> <code>{map.core.path}</code>
        </p>
        <p className="sysmap__note">{map.core.note}</p>
        <ul>
          {map.core.modules.map((m) => (
            <li key={m.name}>
              <code>{m.name}</code>
              <span>{m.does}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="sysmap__lanes">
        <ol className="sysmap__lane" aria-label="Shipped game">
          <li>
            <strong>{map.runtime.name}</strong>
            <span>{map.runtime.does}</span>
          </li>
          <li className="sysmap__out">
            <strong>{gameName}</strong>
            <span>
              Playable build, <a href="#play">below</a>
            </span>
          </li>
        </ol>
        <ol className="sysmap__lane" aria-label="Benchmarks">
          <li>
            <strong>
              <code>{map.bench.name}</code>
            </strong>
            <span>{map.bench.does}</span>
            <span className="sysmap__entries">
              {map.bench.entries.map((e) => (
                <code key={e}>{e}</code>
              ))}
            </span>
          </li>
          <li>
            <strong>
              <code>{map.results.name}</code>
            </strong>
            <span>{map.results.does}</span>
          </li>
          <li className="sysmap__out">
            <strong>Figures and tables</strong>
            <span>
              Rendered on this page from <code>summary.json</code>
            </span>
          </li>
        </ol>
      </div>
      <figcaption>{map.shared}</figcaption>
    </figure>
  );
}
