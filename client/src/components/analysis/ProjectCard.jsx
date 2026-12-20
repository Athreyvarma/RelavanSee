import { ExternalLink, Star, Code2, Calendar, MapPin } from "lucide-react";
import { Badge } from "../common/Badge.jsx";
import { getBandMeta } from "../../constants/similarity.js";
import {
  formatRelativeDate,
  formatSourceName,
  isSafeHttpUrl,
} from "../../utils/format.js";

export function ProjectCard({ project }) {
  const safeLink = isSafeHttpUrl(project.url);
  const bandMeta = getBandMeta(project.similarityBand);
  const updated = formatRelativeDate(project.updatedAt);

  return (
    <article className="print-card rounded-2xl border border-slate-800 bg-[#111827] p-5 transition hover:border-[#A78BFA]/45">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={project.source === "github" ? "secondary" : "accent"}>
              {formatSourceName(project.source)}
            </Badge>
            {project.regionMatch && (
              <Badge tone="success">
                <MapPin className="h-3 w-3" aria-hidden="true" />
                Region keyword match
              </Badge>
            )}
            {project.scopeLabel === "wider_search" && (
              <Badge tone="neutral">Wider search result</Badge>
            )}
          </div>

          <h3 className="mt-2.5 text-base font-semibold text-[#F8FAFC] break-words">
            {safeLink ? (
              <a
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#A78BFA]"
              >
                <span>{project.name}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" aria-hidden="true" />
              </a>
            ) : (
              <span>{project.name}</span>
            )}
          </h3>
        </div>

        <div
          className={`inline-flex shrink-0 flex-col items-end rounded-xl border px-3 py-1.5 ${bandMeta.tone}`}
          title="Textual cosine similarity only (does not include regional boost)"
        >
          <span className="text-lg font-bold leading-none">{project.score}%</span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-wide opacity-80">
            Text match
          </span>
        </div>
      </div>

      <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8] print-muted break-words">
        {project.description || "No public description provided in repository metadata."}
      </p>

      {project.regionalRelevanceNote && (
        <p className="mt-2 text-xs text-slate-400 italic">
          {project.regionalRelevanceNote}
        </p>
      )}

      {(project.language || project.stars !== null || updated || project.topics?.length > 0) && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#94A3B8]">
          {project.language && (
            <span className="inline-flex items-center gap-1">
              <Code2 className="h-3.5 w-3.5 text-[#A78BFA]" aria-hidden="true" />
              {project.language}
            </span>
          )}
          {typeof project.stars === "number" && (
            <span className="inline-flex items-center gap-1">
              <Star className="h-3.5 w-3.5 text-[#FBBF24]" aria-hidden="true" />
              {project.stars.toLocaleString()}
            </span>
          )}
          {updated && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              Updated {updated}
            </span>
          )}
          {project.topics?.slice(0, 4).map((topic) => (
            <span
              key={topic}
              className="rounded-md bg-[#171F32] px-2 py-0.5 text-[11px] text-slate-300"
            >
              {topic}
            </span>
          ))}
        </div>
      )}

      {(project.shared?.length > 0 || project.unmatched?.length > 0) && (
        <div className="mt-4 flex flex-col gap-2 border-t border-slate-800/80 pt-3 text-xs sm:flex-row sm:flex-wrap sm:gap-x-6">
          {project.shared?.length > 0 && (
            <div>
              <span className="font-medium text-[#34D399]">Matched terms: </span>
              <span className="text-[#94A3B8]">{project.shared.join(", ")}</span>
            </div>
          )}
          {project.unmatched?.length > 0 && (
            <div>
              <span className="font-medium text-slate-400">Not in this project: </span>
              <span className="text-slate-500">
                {project.unmatched.slice(0, 6).join(", ")}
                {project.unmatched.length > 6 ? "…" : ""}
              </span>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
