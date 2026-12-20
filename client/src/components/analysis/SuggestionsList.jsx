import { Lightbulb } from "lucide-react";
import { Badge } from "../common/Badge.jsx";

export function SuggestionsList({ suggestions = [] }) {
  if (!suggestions.length) return null;

  return (
    <section className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-[#C77DFF]" aria-hidden="true" />
          <h2 className="text-xl font-bold text-[#F8FAFC]">
            Opportunities to investigate
          </h2>
        </div>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Deterministic, rule-based directions to explore for differentiation. RelavanSee does not claim retrieved projects lack these features without manual inspection.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {suggestions.map((item) => (
          <div
            key={item.title}
            className="print-card rounded-2xl border border-slate-800 bg-[#111827] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#F8FAFC]">{item.title}</h3>
              <Badge tone="accent">{item.dimension}</Badge>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#94A3B8] print-muted">
              {item.rationale}
            </p>
            {item.action && (
              <p className="mt-2 border-t border-slate-800/80 pt-2 text-xs text-slate-300 print-muted">
                <strong className="text-[#A78BFA]">Explore: </strong>
                {item.action}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
