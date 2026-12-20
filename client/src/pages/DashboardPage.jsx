import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, Clock, Layers, Plus, TrendingUp } from "lucide-react";
import { fetchDashboardStats } from "../services/relavanseeApi.js";
import { formatRelativeDate, truncate } from "../utils/format.js";
import { Badge } from "../components/common/Badge.jsx";
import {
  EmptyState,
  ErrorBanner,
  SkeletonCard,
} from "../components/common/States.jsx";
import { DashboardCharts } from "../components/dashboard/DashboardCharts.jsx";

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await fetchDashboardStats();
      setStats(data);
    } catch (err) {
      setError(err.message || "Dashboard statistics are currently unavailable.");
      setStats(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <SkeletonCard lines={1} />
          <SkeletonCard lines={1} />
          <SkeletonCard lines={1} />
        </div>
        <SkeletonCard lines={4} />
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
            Insights
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#F8FAFC]">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Live summary computed solely from reports saved in your current browser session.
          </p>
        </div>

        <Link
          to="/analyze"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#A78BFA] px-4 py-2.5 text-sm font-semibold text-[#080B14] transition hover:bg-[#C77DFF]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Analyze Another Idea
        </Link>
      </div>

      {error && (
        <ErrorBanner
          title="Dashboard unavailable"
          message={error}
          onRetry={loadStats}
        />
      )}

      {!error && stats && stats.totalAnalyses === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No saved analyses yet"
          description="Your dashboard stays strictly free of fake or demo statistics. Save your first idea report to see category distribution and activity trends."
          action={
            <Link
              to="/analyze"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#A78BFA] px-5 py-2.5 text-sm font-semibold text-[#080B14] hover:bg-[#C77DFF]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Analyze Your First Idea
            </Link>
          }
        />
      ) : (
        stats && (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                  <span>Total saved analyses</span>
                  <Layers className="h-4 w-4 text-[#A78BFA]" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#F8FAFC]">
                  {stats.totalAnalyses}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                  <span>Average top textual match</span>
                  <TrendingUp className="h-4 w-4 text-[#C77DFF]" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#F8FAFC]">
                  {stats.averageHighestScore}%
                </p>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
                <div className="flex items-center justify-between text-xs font-medium text-[#94A3B8]">
                  <span>Categories explored</span>
                  <Clock className="h-4 w-4 text-[#6366F1]" aria-hidden="true" />
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#F8FAFC]">
                  {stats.categoryDistribution.length}
                </p>
              </div>
            </div>

            <DashboardCharts
              categoryDistribution={stats.categoryDistribution}
              activityOverTime={stats.activityOverTime}
            />

            {/* Recent analyses */}
            <section className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-[#F8FAFC]">
                  Recent saved analyses
                </h2>
                <Link
                  to="/history"
                  className="text-xs font-medium text-[#A78BFA] hover:text-[#C77DFF]"
                >
                  View all history →
                </Link>
              </div>

              <div className="mt-4 divide-y divide-slate-800/80">
                {stats.recentAnalyses.map((item) => (
                  <Link
                    key={item.id}
                    to={`/history/${item.id}`}
                    className="flex flex-col gap-2 py-3 transition hover:bg-[#171F32]/50 sm:flex-row sm:items-center sm:justify-between sm:px-2 sm:rounded-lg"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#F8FAFC]">
                        {item.title || truncate(item.description, 65)}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]">
                        <Badge tone="secondary">{item.category}</Badge>
                        <span>{item.matchCount} retrieved</span>
                        <span>{formatRelativeDate(item.createdAt)}</span>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-[#A78BFA]">
                      {item.highestScore}%
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )
      )}
    </div>
  );
}
