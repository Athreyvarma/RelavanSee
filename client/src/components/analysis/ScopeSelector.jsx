import { Globe2, MapPin } from "lucide-react";
import { SEARCH_SCOPES, LIMITS } from "../../constants/options.js";

export function ScopeSelector({ scope, region, onScopeChange, onRegionChange, error, disabled }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-[#F8FAFC]">
          Search scope
        </label>
        <span className="text-xs text-[#94A3B8]">
          Keyword-based regional relevance
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Search scope">
        {SEARCH_SCOPES.map((item) => {
          const active = scope === item.value;
          return (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onScopeChange(item.value)}
              className={`flex flex-col items-start rounded-xl border px-3.5 py-2.5 text-left transition disabled:opacity-50 ${
                active
                  ? "border-[#A78BFA] bg-[#A78BFA]/12 text-[#F8FAFC]"
                  : "border-slate-800 bg-[#080B14]/60 text-[#94A3B8] hover:border-slate-700 hover:text-[#F8FAFC]"
              }`}
            >
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                {item.value === "global" ? (
                  <Globe2 className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
                ) : (
                  <MapPin className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
                )}
                {item.label}
              </span>
              <span className="mt-1 text-[11px] leading-snug text-[#94A3B8]">
                {item.description}
              </span>
            </button>
          );
        })}
      </div>

      {scope !== "global" && (
        <div className="pt-1">
          <label htmlFor="region-input" className="mb-1.5 block text-xs font-medium text-[#F8FAFC]">
            Region name <span className="text-[#F87171]">*</span>
          </label>
          <input
            id="region-input"
            type="text"
            disabled={disabled}
            maxLength={LIMITS.MAX_REGION}
            value={region}
            onChange={(e) => onRegionChange(e.target.value)}
            placeholder={
              scope === "national"
                ? "e.g., India"
                : "e.g., Visakhapatnam, Andhra Pradesh, India"
            }
            className="w-full rounded-xl border border-slate-700 bg-[#080B14] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] transition focus:border-[#A78BFA] focus:outline-none disabled:opacity-50"
          />
          <p className="mt-1 text-xs text-[#94A3B8]">
            Local keywords are searched first, then wider search results appear separately if needed. Verified geographic metadata is not assumed.
          </p>
          {error && <p className="mt-1 text-xs text-[#F87171]">{error}</p>}
        </div>
      )}
    </div>
  );
}
