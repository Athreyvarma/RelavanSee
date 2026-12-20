export const BAND_META = {
  none: {
    label: "No matches retrieved",
    tone: "text-[#94A3B8] border-slate-700 bg-slate-800/60",
    stroke: "#64748B",
  },
  low: {
    label: "Low textual similarity (heuristic)",
    tone: "text-[#34D399] border-emerald-500/30 bg-emerald-500/10",
    stroke: "#34D399",
  },
  moderate: {
    label: "Moderate textual similarity (heuristic)",
    tone: "text-[#FBBF24] border-amber-500/30 bg-amber-500/10",
    stroke: "#FBBF24",
  },
  high: {
    label: "High textual similarity (heuristic)",
    tone: "text-[#C77DFF] border-purple-500/30 bg-purple-500/10",
    stroke: "#C77DFF",
  },
  very_high: {
    label: "Very high textual similarity (heuristic)",
    tone: "text-[#F87171] border-red-500/30 bg-red-500/10",
    stroke: "#F87171",
  },
};

export function getBandMeta(bandKey) {
  return BAND_META[bandKey] || BAND_META.low;
}
