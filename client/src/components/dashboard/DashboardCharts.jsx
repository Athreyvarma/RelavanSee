import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
} from "recharts";
import { formatShortDate } from "../../utils/format.js";

const tooltipStyle = {
  backgroundColor: "#171F32",
  border: "1px solid #334155",
  borderRadius: "10px",
  color: "#F8FAFC",
  fontSize: "12px",
};

export function DashboardCharts({ categoryDistribution = [], activityOverTime = [] }) {
  const activityData = activityOverTime.map((item) => ({
    ...item,
    label: formatShortDate(item.date) || item.date,
  }));

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
        <h2 className="text-base font-semibold text-[#F8FAFC]">Category distribution</h2>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Saved analyses grouped by selected category.
        </p>
        <div className="mt-4 h-64 w-full">
          {categoryDistribution.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-[#94A3B8]">
              No category data yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryDistribution} margin={{ top: 8, right: 12, left: -18, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis
                  dataKey="category"
                  tick={{ fill: "#94A3B8", fontSize: 11 }}
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={50}
                />
                <YAxis allowDecimals={false} tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar dataKey="count" name="Analyses" fill="#A78BFA" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-[#111827] p-5">
        <h2 className="text-base font-semibold text-[#F8FAFC]">Activity over time</h2>
        <p className="mt-1 text-xs text-[#94A3B8]">
          Daily count of saved reports in the last 7 days.
        </p>
        <div className="mt-4 h-64 w-full">
          {activityData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-[#94A3B8]">
              No timeline data yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData} margin={{ top: 8, right: 12, left: -18, bottom: 8 }}>
                <defs>
                  <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="label" tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fill: "#94A3B8", fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="count"
                  name="Analyses"
                  stroke="#C77DFF"
                  strokeWidth={2}
                  fill="url(#activityFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
