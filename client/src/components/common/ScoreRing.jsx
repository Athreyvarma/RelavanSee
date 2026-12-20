import { getBandMeta } from "../../constants/similarity.js";

export function ScoreRing({ score = 0, band = "low", size = 148 }) {
  const safeScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const strokeWidth = 11;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - safeScore / 100);
  const meta = getBandMeta(band);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Highest textual similarity ${safeScore} percent`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148,163,184,0.16)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={meta.stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{ transition: "stroke-dashoffset 600ms ease-out" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-3xl font-extrabold tracking-tight text-[#F8FAFC] print-card border-0">
          {safeScore}%
        </span>
        <span className="text-[11px] font-medium uppercase tracking-wider text-[#94A3B8] print-muted">
          Top match
        </span>
      </div>
    </div>
  );
}
