const TONES = {
  neutral: "bg-slate-800/80 text-[#94A3B8] border-slate-700/80",
  primary: "bg-[#A78BFA]/12 text-[#A78BFA] border-[#A78BFA]/30",
  accent: "bg-[#C77DFF]/12 text-[#C77DFF] border-[#C77DFF]/30",
  secondary: "bg-[#6366F1]/15 text-indigo-300 border-[#6366F1]/35",
  success: "bg-[#34D399]/12 text-[#34D399] border-[#34D399]/30",
  warning: "bg-[#FBBF24]/12 text-[#FBBF24] border-[#FBBF24]/30",
  error: "bg-[#F87171]/12 text-[#F87171] border-[#F87171]/30",
};

export function Badge({ children, tone = "neutral", className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONES[tone] || TONES.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
