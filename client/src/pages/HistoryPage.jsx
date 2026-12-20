import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Clock,
  Edit3,
  ExternalLink,
  History as HistoryIcon,
  Plus,
  Trash2,
} from "lucide-react";
import {
  deleteHistoryById,
  fetchHistory,
} from "../services/relavanseeApi.js";
import { getBandMeta } from "../constants/similarity.js";
import { formatRelativeDate, truncate } from "../utils/format.js";
import { Badge } from "../components/common/Badge.jsx";
import {
  ConfirmModal,
  EmptyState,
  ErrorBanner,
  SkeletonCard,
} from "../components/common/States.jsx";
import { HistoryFilters } from "../components/history/HistoryFilters.jsx";

export function HistoryPage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchHistory({ q: searchQuery, category, sort });
      setReports(Array.isArray(data.reports) ? data.reports : []);
    } catch (err) {
      setError(err.message || "History is currently unavailable.");
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, category, sort]);

  useEffect(() => {
    const timer = setTimeout(loadReports, 180);
    return () => clearTimeout(timer);
  }, [loadReports]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteHistoryById(pendingDelete.id);
      setReports((prev) => prev.filter((item) => item.id !== pendingDelete.id));
      setPendingDelete(null);
    } catch (err) {
      setError(err.message || "Could not delete the report.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
            Saved Reports
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#F8FAFC]">
            Analysis history
          </h1>
          <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[#94A3B8]">
            <Clock className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
            Reports are private to this browser session and automatically expire after 7 days.
          </p>
        </div>

        <Link
          to="/analyze"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#A78BFA] px-4 py-2.5 text-sm font-semibold text-[#080B14] transition hover:bg-[#C77DFF]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Analysis
        </Link>
      </div>

      <HistoryFilters
        searchQuery={searchQuery}
        category={category}
        sort={sort}
        onSearchChange={setSearchQuery}
        onCategoryChange={setCategory}
        onSortChange={setSort}
      />

      {error && (
        <ErrorBanner
          title="History unavailable"
          message={error}
          onRetry={loadReports}
        />
      )}

      {loading ? (
        <div className="space-y-3">
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
          <SkeletonCard lines={2} />
        </div>
      ) : !error && reports.length === 0 ? (
        <EmptyState
          icon={HistoryIcon}
          title={
            searchQuery || category !== "All"
              ? "No matching saved reports"
              : "No saved reports yet"
          }
          description={
            searchQuery || category !== "All"
              ? "Try clearing your search or changing the category filter."
              : "Analyze an idea and choose Save report for 7 days to revisit it here."
          }
          action={
            <Link
              to="/analyze"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A78BFA] px-4 py-2 text-sm font-semibold text-[#080B14] hover:bg-[#C77DFF]"
            >
              Analyze Your First Idea
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {reports.map((report) => {
            const bandMeta = getBandMeta(report.similarityBand);
            return (
              <article
                key={report.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-[#111827] p-5 transition hover:border-[#A78BFA]/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone="primary">{report.category || "Other"}</Badge>
                    {report.scope && report.scope !== "global" && (
                      <Badge tone="accent">
                        {report.scope}: {report.region}
                      </Badge>
                    )}
                    <span className="text-xs text-[#94A3B8]">
                      {formatRelativeDate(report.createdAt)}
                    </span>
                  </div>

                  <h2 className="text-base font-semibold text-[#F8FAFC] break-words">
                    <Link
                      to={`/history/${report.id}`}
                      state={{ report }}
                      className="hover:text-[#A78BFA]"
                    >
                      {report.title || truncate(report.description || report.idea, 72)}
                    </Link>
                  </h2>
                  <p className="text-sm text-[#94A3B8] break-words">
                    {truncate(report.description || report.idea, 150)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
                  <div className={`rounded-xl border px-3 py-1.5 text-center ${bandMeta.tone}`}>
                    <div className="text-base font-bold leading-none">
                      {report.highestScore || 0}%
                    </div>
                    <div className="mt-0.5 text-[10px] uppercase tracking-wide opacity-80">
                      Top match
                    </div>
                  </div>

                  <Link
                    to={`/history/${report.id}`}
                    state={{ report }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#171F32] px-3 py-2 text-xs font-medium text-[#F8FAFC] hover:border-[#A78BFA]/60"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Open
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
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
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#171F32] px-3 py-2 text-xs font-medium text-[#F8FAFC] hover:border-[#A78BFA]/60"
                    title="Revise and re-analyze"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    Revise
                  </button>

                  <button
                    type="button"
                    onClick={() => setPendingDelete(report)}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-700 bg-transparent p-2 text-[#94A3B8] transition hover:border-[#F87171]/60 hover:text-[#F87171]"
                    aria-label="Delete saved report"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete saved report?"
        description="This report will be permanently removed from your 7-day browser history."
        confirmLabel="Delete report"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
