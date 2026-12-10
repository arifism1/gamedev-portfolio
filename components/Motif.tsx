// Blueprint-style line drawings of each project's subject. Purely illustrative: no data.

type Kind = "doors" | "jump" | "throw" | "dungeon";

export default function Motif({ kind, accent }: { kind: Kind; accent: string }) {
  const line = { stroke: accent, fill: "none", strokeWidth: 1.5, vectorEffect: "non-scaling-stroke" as const };
  const faint = { ...line, strokeOpacity: 0.35 };
  const dash = { ...line, strokeDasharray: "4 5" };

  return (
    <svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid meet" role="presentation">
      {kind === "doors" && (
        <g>
          <path d="M160 10 V62 M160 82 V118 M160 138 V170" {...line} strokeWidth={3} />
          <path d="M160 62 V82" {...line} strokeWidth={3} strokeOpacity={0.9} />
          <path d="M156 118 h8 M156 138 h8" {...faint} />
          {[...Array(14)].map((_, i) => (
            <circle key={i} cx={40 + (i % 5) * 18 + (i % 2) * 6} cy={40 + Math.floor(i / 5) * 40 + (i % 3) * 8} r={3} fill={accent} fillOpacity={0.8} />
          ))}
          <path d="M120 70 C140 100 150 128 160 128 S 200 120 240 96" {...dash} />
          <path d="M110 140 C130 140 145 128 160 128" {...dash} strokeOpacity={0.6} />
          <rect x="230" y="40" width="70" height="100" {...faint} />
          {[...Array(6)].map((_, i) => (
            <path key={i} d={`M${190 + i * 8} ${150 - i * 4} l6 -6`} {...faint} />
          ))}
        </g>
      )}
      {kind === "jump" && (
        <g>
          <path d="M20 140 H120 M200 140 H300" {...line} strokeWidth={3} />
          <path d="M120 140 V170 M200 140 V170" {...faint} />
          <path d="M70 140 C110 60 170 60 214 140" {...dash} />
          <path d="M120 140 h18" {...line} strokeOpacity={0.9} strokeWidth={6} />
          <rect x="62" y="122" width="14" height="18" {...line} />
          <rect x="207" y="122" width="14" height="18" {...faint} />
          <path d="M142 70 v-14 M142 63 h30 M172 70 v-14" {...faint} />
          <path d="M120 150 h18" {...faint} />
        </g>
      )}
      {kind === "throw" && (
        <g>
          <circle cx="270" cy="70" r="30" {...line} />
          <circle cx="270" cy="70" r="18" {...faint} />
          <circle cx="270" cy="70" r="6" {...line} />
          <path d="M40 130 Q 150 10 262 74" {...dash} />
          <path d="M40 130 Q 150 30 264 96" {...dash} strokeOpacity={0.4} />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle key={i} cx={30 + i * 6} cy={150 - i * 5 + (i % 2) * 2} r={2.2} fill={accent} fillOpacity={0.5 + i * 0.1} />
          ))}
          <path d="M20 170 H300" {...faint} />
        </g>
      )}
      {kind === "dungeon" && (
        <g>
          <rect x="20" y="20" width="70" height="50" {...line} />
          <rect x="130" y="30" width="60" height="40" {...line} />
          <rect x="230" y="18" width="70" height="60" {...line} />
          <rect x="40" y="110" width="80" height="55" {...line} />
          <rect x="170" y="112" width="90" height="50" {...line} />
          <path d="M90 45 H130 M190 50 H230 M80 70 V110 M215 70 V112 M120 138 H170" {...dash} />
          <path d="M265 78 V100 H300" {...faint} />
          <circle cx="55" cy="45" r="4" fill={accent} />
          <path d="M210 132 l10 10 m0 -10 l-10 10" {...line} />
        </g>
      )}
    </svg>
  );
}
