import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  BookmarkCheck,
  BookmarkPlus,
  Edit3,
  Plus,
  Printer,
  SearchX,
  Info,
  AlertTriangle,
  MapPin,
  Globe2,
} from "lucide-react";
import { getBandMeta } from "../constants/similarity.js";
import { HONEST_DISCLAIMER } from "../constants/content.js";
import { fetchHistoryById, saveReport } from "../services/relavanseeApi.js";
import { formatRelativeDate } from "../utils/format.js";
import { Badge } from "../components/common/Badge.jsx";
import { ScoreRing } from "../components/common/ScoreRing.jsx";
import {
  EmptyState,
  ErrorBanner,
  SkeletonCard,
} from "../components/common/States.jsx";
import { CoverageNotice } from "../components/analysis/CoverageNotice.jsx";
import { ProjectCard } from "../components/analysis/ProjectCard.jsx";
import { SuggestionsList } from "../components/analysis/SuggestionsList.jsx";

export function ResultsPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [report, setReport] = useState(location.state?.report || null);
  const [loading, setLoading] = useState(Boolean(id && !location.state?.report));
  const [error, setError] = useState("");
  const [saveState, setSaveState] = useState({
    saving: false,
    saved: Boolean(location.state?.report?.saved || id),
    message:
      location.state?.report?.saveStatus === "saved"
        ? "Saved to your browser history for 7 days."
        : location.state?.report?.saveStatus === "database_unavailable"
          ? "Analysis succeeded, but MongoDB was unavailable so this report was NOT saved."
          : location.state?.report?.saveStatus === "save_failed"
            ? "Analysis succeeded, but saving to history failed."
            : "",
    isError:
      location.state?.report?.saveStatus === "database_unavailable" ||
      location.state?.report?.saveStatus === "save_failed",
  });

  useEffect(() => {
    if (!id) {
      if (location.state?.report) {
        setReport(location.state.report);
      }
      return;
    }

    let active = true;
    setLoading(true);
    setError("");
    fetchHistoryById(id)
      .then((data) => {
        if (!active) return;
        setReport(data.report);
        setSaveState({ saving: false, saved: true, message: "", isError: false });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Could not load the saved report.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, location.state?.report]);

  async function handleSave() {
    if (!report || saveState.saving || saveState.saved) return;
    setSaveState({ saving: true, saved: false, message: "", isError: false });
    try {
      const data = await saveReport(report);
      setReport((prev) => ({ ...prev, id: data.report?.id || prev?.id, saved: true }));
      setSaveState({
        saving: false,
        saved: true,
        message: data.duplicate
          ? "Already saved recently in your history."
          : "Report saved for 7 days.",
        isError: false,
      });
    } catch (err) {
      setSaveState({
        saving: false,
        saved: false,
        message: err.message || "Could not save report. Please check MongoDB availability.",
        isError: true,
      });
    }
  }

  function handleRevise() {
    navigate("/analyze", {
      state: {
        prefill: {
          title: report.title,
          description: report.description || report.idea,
          category: report.category,
          scope: report.scope,
          region: report.region,
        },
      },
    });
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <SkeletonCard lines={4} />
        <SkeletonCard lines={3} />
        <SkeletonCard lines={3} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <ErrorBanner title="Could not load report" message={error} />
        <Link
          to="/history"
          className="inline-flex items-center rounded-xl border border-slate-700 bg-[#111827] px-4 py-2 text-sm font-medium text-[#F8FAFC] hover:border-[#A78BFA]/50"
        >
          Back to History
        </Link>
      </div>
    );
  }

  if (!report) {
    return (
      <EmptyState
        icon={SearchX}
        title="No analysis report selected"
        description="Submit a new project idea to view textual similarity results, matched terms, and differentiation opportunities."
        action={
          <Link
            to="/analyze"
            className="inline-flex items-center gap-2 rounded-xl bg-[#A78BFA] px-5 py-2.5 text-sm font-semibold text-[#080B14] hover:bg-[#C77DFF]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Analyze Your Idea
          </Link>
        }
      />
    );
  }

  const matches = report.matches || [];
  const bandMeta = getBandMeta(report.similarityBand);
  const regionalMatches =
    report.regionalMatches || matches.filter((m) => m.regionMatch);
  const widerMatches =
    report.widerMatches ||
    (report.scope === "global" ? matches : matches.filter((m) => !m.regionMatch));
  const sharedAcrossAll = [...new Set(matches.flatMap((m) => m.shared || []))];
  const isScoped = report.scope && report.scope !== "global";

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header & Summary Card */}
      <section className="print-card rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 flex-1 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary">{report.category || "Other"}</Badge>
              <Badge tone={isScoped ? "accent" : "secondary"}>
                {isScoped ? `${report.scope}: ${report.region}` : "Global scope"}
              </Badge>
              {report.sourceCoverage?.isMockData && (
                <Badge tone="warning">Sample data — not live GitHub</Badge>
              )}
              {report.analysisTimestamp && (
                <span className="text-xs text-[#94A3B8]">
                  {formatRelativeDate(report.analysisTimestamp)}
                </span>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#F8FAFC] sm:text-3xl break-words">
              {report.title || "Idea Analysis Report"}
            </h1>
            <p className="text-sm leading-relaxed text-[#94A3B8] print-muted break-words">
              {report.description || report.idea}
            </p>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${bandMeta.tone}`}>
                {bandMeta.label}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <ScoreRing
              score={report.highestScore || 0}
              band={report.similarityBand}
            />
            <span className="max-w-[160px] text-center text-[11px] text-[#94A3B8] print-muted">
              Highest textual match among retrieved sources
            </span>
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="no-print mt-6 flex flex-wrap items-center gap-2.5 border-t border-slate-800/80 pt-5">
          <button
            type="button"
            disabled={saveState.saving || saveState.saved}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#A78BFA] px-4 py-2 text-sm font-semibold text-[#080B14] transition hover:bg-[#C77DFF] disabled:opacity-65"
          >
            {saveState.saved ? (
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
            )}
            {saveState.saved ? "Saved" : saveState.saving ? "Saving..." : "Save Report"}
          </button>

          <button
            type="button"
            onClick={handleRevise}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#171F32] px-4 py-2 text-sm font-medium text-[#F8FAFC] transition hover:border-[#A78BFA]/60"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            Revise Idea
          </button>

          <Link
            to="/analyze"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#171F32] px-4 py-2 text-sm font-medium text-[#F8FAFC] transition hover:border-[#A78BFA]/60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Analyze Another
          </Link>

          <button
            type="button"
            onClick={() => window.print()}
            className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-transparent px-4 py-2 text-sm font-medium text-[#94A3B8] transition hover:border-slate-500 hover:text-[#F8FAFC]"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print / Save PDF
          </button>
        </div>

        {saveState.message && (
          <p
            role="status"
            className={`no-print mt-3 text-xs font-medium ${
              saveState.isError ? "text-[#FBBF24]" : "text-[#34D399]"
            }`}
          >
            {saveState.message}
          </p>
        )}
      </section>

      {/* Source Coverage */}
      <CoverageNotice coverage={report.sourceCoverage} />

      {/* Keywords Overview */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="print-card rounded-2xl border border-slate-800 bg-[#111827] p-5">
          <h2 className="text-sm font-semibold text-[#F8FAFC]">
            Extracted domain keywords
          </h2>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Prioritized after removing stopwords and generic filler terms.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {(report.keywords || []).length === 0 ? (
              <span className="text-xs text-[#94A3B8]">None recorded</span>
            ) : (
              report.keywords.map((kw) => (
                <Badge key={kw} tone="primary">
                  {kw}
                </Badge>
              ))
            )}
          </div>
        </div>

        <div className="print-card rounded-2xl border border-slate-800 bg-[#111827] p-5">
          <h2 className="text-sm font-semibold text-[#F8FAFC]">
            Shared vocabulary across matches
          </h2>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Terms appearing in both your idea and at least one retrieved project.
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {sharedAcrossAll.length === 0 ? (
              <span className="text-xs text-[#94A3B8]">
                No overlapping terms found in retrieved metadata.
              </span>
            ) : (
              sharedAcrossAll.map((kw) => (
                <Badge key={kw} tone="success">
                  {kw}
                </Badge>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Rule-based Differentiation Suggestions */}
      <SuggestionsList suggestions={report.suggestions} />

      {/* Retrieved Evidence / Ranked Matches */}
      <section className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-[#F8FAFC]">
            Retrieved existing projects ({matches.length})
          </h2>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Public metadata retrieved during this check, ranked by textual cosine similarity (with regional keyword matches grouped separately when requested).
          </p>
        </div>

        {matches.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matching public projects returned"
            description="Your search succeeded, but returned zero matches for these keywords. Try broader domain terms. Zero matches does not establish that an idea is completely new."
          />
        ) : isScoped ? (
          <div className="space-y-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                <h3 className="text-base font-semibold text-[#F8FAFC]">
                  Keyword-based regional matches for &ldquo;{report.region}&rdquo; ({regionalMatches.length})
                </h3>
              </div>
              {regionalMatches.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#111827]/70 p-4 text-sm text-[#94A3B8]">
                  No retrieved projects mentioned &ldquo;{report.region}&rdquo; keywords in their public metadata. Wider search results are shown separately below.
                </div>
              ) : (
                <div className="space-y-3">
                  {regionalMatches.map((project) => (
                    <ProjectCard key={project.url} project={project} />
                  ))}
                </div>
              )}
            </div>

            {widerMatches.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Globe2 className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                  <h3 className="text-base font-semibold text-[#F8FAFC]">
                    Wider global search results ({widerMatches.length})
                  </h3>
                </div>
                <p className="text-xs text-[#94A3B8]">
                  These results did not contain region keywords and are kept separate from regional matches.
                </p>
                <div className="space-y-3">
                  {widerMatches.map((project) => (
                    <ProjectCard key={project.url} project={project} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {matches.map((project) => (
              <ProjectCard key={project.url} project={project} />
            ))}
          </div>
        )}
      </section>

      {/* Score Explanation & Limitations */}
      <section className="print-card grid grid-cols-1 gap-4 rounded-2xl border border-slate-800 bg-[#111827] p-6 md:grid-cols-2">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#A78BFA]" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              How this score was calculated
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8] print-muted">
              {report.explanation ||
                "Descriptions and retrieved metadata are tokenized, filtered for stopwords, weighted using TF-IDF, and compared with cosine similarity (dot product divided by vector magnitudes). Scores are heuristic percentages between 0 and 100."}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#FBBF24]" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold text-[#F8FAFC]">
              Search limitations &amp; disclaimer
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#94A3B8] print-muted">
              {report.disclaimer || HONEST_DISCLAIMER}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
