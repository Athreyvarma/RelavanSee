import { Search } from "lucide-react";
import { CATEGORIES } from "../../constants/options.js";

export function HistoryFilters({
  searchQuery,
  category,
  sort,
  onSearchChange,
  onCategoryChange,
  onSortChange,
}) {
  return (
    <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-800 bg-[#111827] p-4 sm:grid-cols-3">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
          aria-hidden="true"
        />
        <label htmlFor="history-search" className="sr-only">
          Search saved reports
        </label>
        <input
          id="history-search"
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search title, description, keyword..."
          className="w-full rounded-xl border border-slate-700 bg-[#080B14] py-2 pl-9 pr-3 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#A78BFA] focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="history-category" className="sr-only">
          Filter by category
        </label>
        <select
          id="history-category"
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-[#080B14] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#A78BFA] focus:outline-none"
        >
          <option value="All">All categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="history-sort" className="sr-only">
          Sort reports
        </label>
        <select
          id="history-sort"
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full rounded-xl border border-slate-700 bg-[#080B14] px-3 py-2 text-sm text-[#F8FAFC] focus:border-[#A78BFA] focus:outline-none"
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="score">Highest similarity first</option>
        </select>
      </div>
    </div>
  );
}
