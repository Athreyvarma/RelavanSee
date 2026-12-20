import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { RotateCcw, Search, Sparkles } from "lucide-react";
import { CATEGORIES, LIMITS } from "../constants/options.js";
import { EXAMPLE_IDEAS, HONEST_DISCLAIMER } from "../constants/content.js";
import { validateIdeaForm } from "../utils/validation.js";
import { analyzeIdea } from "../services/relavanseeApi.js";
import { ScopeSelector } from "../components/analysis/ScopeSelector.jsx";
import { ErrorBanner, SkeletonCard } from "../components/common/States.jsx";

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "Hackathon Idea",
  scope: "global",
  region: "",
  save: false,
};

export function AnalyzePage({ dbConnected }) {
  const location = useLocation();
  const navigate = useNavigate();
  const submitGuardRef = useRef(false);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const prefill = location.state?.prefill;
    if (prefill) {
      setForm({
        title: prefill.title || "",
        description: prefill.description || prefill.idea || "",
        category: CATEGORIES.includes(prefill.category)
          ? prefill.category
          : "Other",
        scope: prefill.scope || "global",
        region: prefill.region || "",
        save: false,
      });
      setErrors({});
      setApiError("");
    }
  }, [location.state]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
    if (apiError) setApiError("");
  }

  function applyExample(example) {
    setForm({
      title: example.title,
      description: example.description,
      category: example.category,
      scope: example.scope,
      region: example.region,
      save: false,
    });
    setErrors({});
    setApiError("");
  }

  function handleClear() {
    setForm(EMPTY_FORM);
    setErrors({});
    setApiError("");
  }

  async function runAnalysis() {
    if (submitGuardRef.current) return;

    const validationErrors = validateIdeaForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    submitGuardRef.current = true;
    setLoading(true);
    setApiError("");

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        category: form.category,
        scope: form.scope,
        region: form.scope === "global" ? "" : form.region.trim(),
        save: form.save,
      };
      const report = await analyzeIdea(payload);
      navigate("/results", { state: { report } });
    } catch (error) {
      setApiError(error?.message || "Analysis could not be completed. Please try again.");
    } finally {
      submitGuardRef.current = false;
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    runAnalysis();
  }

  const charCount = form.description.length;
  const charTone =
    charCount > LIMITS.MAX_DESCRIPTION
      ? "text-[#F87171]"
      : charCount >= LIMITS.MIN_DESCRIPTION
        ? "text-[#34D399]"
        : "text-[#94A3B8]";

  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-fade-up">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
          Idea Discovery
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#F8FAFC]">
          Analyze your project idea
        </h1>
        <p className="mt-2 text-sm text-[#94A3B8]">
          Describe what you want to build in plain language. RelavanSee will extract domain terms, query public repositories, and compute textual overlap.
        </p>
      </div>

      {/* Example chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#94A3B8]">
          <Sparkles className="h-3.5 w-3.5 text-[#C77DFF]" aria-hidden="true" />
          Try an example:
        </span>
        {EXAMPLE_IDEAS.map((ex) => (
          <button
            key={ex.label}
            type="button"
            disabled={loading}
            onClick={() => applyExample(ex)}
            className="rounded-lg border border-slate-800 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-[#A78BFA]/50 hover:text-[#F8FAFC] disabled:opacity-50"
          >
            {ex.label}
          </button>
        ))}
      </div>

      {apiError && (
        <ErrorBanner
          title="Analysis unavailable"
          message={apiError}
          onRetry={runAnalysis}
        />
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-6 rounded-2xl border border-slate-800 bg-[#111827] p-5 shadow-xl sm:p-7"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="idea-title" className="mb-1.5 block text-sm font-medium text-[#F8FAFC]">
              Idea title <span className="text-xs font-normal text-[#94A3B8]">(optional)</span>
            </label>
            <input
              id="idea-title"
              type="text"
              disabled={loading}
              maxLength={LIMITS.MAX_TITLE}
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="e.g., Surplus Food Bridge"
              className="w-full rounded-xl border border-slate-700 bg-[#080B14] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] transition focus:border-[#A78BFA] focus:outline-none disabled:opacity-50"
            />
            {errors.title && <p className="mt-1 text-xs text-[#F87171]">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="idea-category" className="mb-1.5 block text-sm font-medium text-[#F8FAFC]">
              Category <span className="text-xs font-normal text-[#94A3B8]">(optional)</span>
            </label>
            <select
              id="idea-category"
              disabled={loading}
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-[#080B14] px-3.5 py-2.5 text-sm text-[#F8FAFC] transition focus:border-[#A78BFA] focus:outline-none disabled:opacity-50"
            >
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="idea-description" className="text-sm font-medium text-[#F8FAFC]">
              Detailed description <span className="text-[#F87171]">*</span>
            </label>
            <span className={`text-xs font-medium ${charTone}`} aria-live="polite">
              {charCount} / {LIMITS.MAX_DESCRIPTION}
            </span>
          </div>
          <textarea
            id="idea-description"
            rows={5}
            disabled={loading}
            maxLength={LIMITS.MAX_DESCRIPTION}
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Describe who the project helps, the problem it solves, and the main workflow..."
            className="w-full resize-y rounded-xl border border-slate-700 bg-[#080B14] px-3.5 py-3 text-sm leading-relaxed text-[#F8FAFC] placeholder-[#64748B] transition focus:border-[#A78BFA] focus:outline-none disabled:opacity-50"
          />
          {errors.description ? (
            <p className="mt-1 text-xs text-[#F87171]">{errors.description}</p>
          ) : (
            <p className="mt-1 text-xs text-[#94A3B8]">
              Include at least {LIMITS.MIN_DESCRIPTION} characters and meaningful domain terms. Avoid pasting confidential details.
            </p>
          )}
        </div>

        <ScopeSelector
          scope={form.scope}
          region={form.region}
          onScopeChange={(value) => updateField("scope", value)}
          onRegionChange={(value) => updateField("region", value)}
          error={errors.region}
          disabled={loading}
        />

        <div className="flex flex-col gap-4 border-t border-slate-800/80 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-[#94A3B8]">
            <input
              type="checkbox"
              disabled={loading}
              checked={form.save}
              onChange={(e) => updateField("save", e.target.checked)}
              className="h-4 w-4 rounded border-slate-600 bg-[#080B14] accent-[#A78BFA]"
            />
            <span>
              Save report for 7 days
              {!dbConnected && (
                <span className="ml-1 text-xs text-[#FBBF24]">(MongoDB offline)</span>
              )}
            </span>
          </label>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-[#171F32] px-4 py-2.5 text-sm font-medium text-[#F8FAFC] transition hover:border-slate-500 disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Clear
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#A78BFA] px-5 py-2.5 text-sm font-semibold text-[#080B14] transition hover:bg-[#C77DFF] disabled:cursor-wait disabled:opacity-60 sm:flex-initial"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {loading ? "Analyzing..." : "Analyze Idea"}
            </button>
          </div>
        </div>
      </form>

      {loading && (
        <div className="space-y-3" aria-live="polite" aria-busy="true">
          <p className="text-xs font-medium text-[#A78BFA]">
            Searching public repositories and computing TF-IDF similarity...
          </p>
          <SkeletonCard lines={3} />
          <SkeletonCard lines={2} />
        </div>
      )}

      <p className="text-xs leading-relaxed text-[#94A3B8]">{HONEST_DISCLAIMER}</p>
    </div>
  );
}
