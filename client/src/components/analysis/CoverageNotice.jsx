import { AlertTriangle, Database, Info, Layers } from "lucide-react";
import { Badge } from "../common/Badge.jsx";
import { formatSourceName } from "../../utils/format.js";

export function CoverageNotice({ coverage }) {
  if (!coverage) return null;

  const succeeded = coverage.succeededProviders || [];
  const failed = coverage.failedProviders || [];

  return (
    <div className="print-card space-y-3 rounded-2xl border border-slate-800 bg-[#111827] p-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium text-[#F8FAFC]">
          <Layers className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
          Source coverage
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {coverage.isMockData && (
            <Badge tone="warning">Sample data (MOCK_MODE)</Badge>
          )}
          {coverage.cacheHits > 0 && (
            <Badge tone="secondary">
              <Database className="h-3 w-3" aria-hidden="true" />
              {coverage.cacheHits} cached
            </Badge>
          )}
          <Badge tone="primary">
            {coverage.totalAnalyzed || 0} analyzed / {coverage.totalRetrieved || 0} retrieved
          </Badge>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
        <span>Sources queried:</span>
        {succeeded.map((name) => (
          <Badge key={name} tone="success">
            {formatSourceName(name.replace(/^hackathon:/, ""))} (ok)
          </Badge>
        ))}
        {!coverage.hackathonEnabled && !coverage.isMockData && (
          <span className="inline-flex items-center gap-1 text-slate-400">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            GitHub only — optional hackathon search key not configured.
          </span>
        )}
      </div>

      {failed.length > 0 && (
        <div className="flex items-start gap-2 rounded-xl border border-[#FBBF24]/30 bg-[#FBBF24]/10 p-3 text-xs text-amber-100">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#FBBF24]" aria-hidden="true" />
          <div>
            <p className="font-semibold">Some search sources were unavailable</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-amber-200/90">
              {failed.map((entry) => (
                <li key={entry.provider}>
                  <strong>{formatSourceName(entry.provider)}:</strong> {entry.reason}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
