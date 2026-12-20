import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Search,
  BarChart3,
  Lightbulb,
  ShieldCheck,
  Globe2,
  History,
  ChevronDown,
  AlertCircle,
} from "lucide-react";
import { EXAMPLE_IDEAS, HONEST_DISCLAIMER } from "../constants/content.js";
import { Badge } from "../components/common/Badge.jsx";

const HOW_IT_WORKS = [
  {
    step: "01",
    icon: Search,
    title: "Describe your idea",
    body: "Enter a clear project summary (10–1,000 characters), pick a category, and optionally add a regional focus.",
  },
  {
    step: "02",
    icon: Globe2,
    title: "Discover existing work",
    body: "RelavanSee extracts domain keywords and searches public GitHub repositories (plus optional Devpost/Devfolio search when configured).",
  },
  {
    step: "03",
    icon: BarChart3,
    title: "Inspect textual overlap",
    body: "TF-IDF weighted vectors and cosine similarity measure shared vocabulary transparently — with no LLM inventing scores.",
  },
  {
    step: "04",
    icon: Lightbulb,
    title: "Plan differentiation",
    body: "Review rule-based opportunities to investigate — such as underserved users, offline use, accessibility, or regional workflows.",
  },
];

const FEATURES = [
  {
    icon: BarChart3,
    title: "Explainable similarity scoring",
    body: "Pure JavaScript TF-IDF + cosine similarity pipeline showing matched terms, unmatched terms, and heuristic bands.",
  },
  {
    icon: Globe2,
    title: "Scope-aware discovery",
    body: "Search globally, nationally, or regionally. Local keyword matches and wider fallback results are always labeled separately.",
  },
  {
    icon: ShieldCheck,
    title: "Privacy-first anonymous history",
    body: "No forced signup or passwords. Saved reports are isolated to your browser via an HttpOnly session cookie and expire after 7 days.",
  },
  {
    icon: History,
    title: "Revise & refine workflow",
    body: "Save reports to MongoDB, search or filter past checks, revisit findings, and revise your idea description in one click.",
  },
];

const FAQS = [
  {
    q: "Does a low similarity score prove my idea is completely original?",
    a: "No. RelavanSee only compares your text against a bounded set of retrieved public titles, descriptions, and topics. Different wording, private repositories, commercial apps, and search limits mean low similarity never guarantees uniqueness or patentability.",
  },
  {
    q: "How is the similarity percentage calculated?",
    a: "Your idea and each retrieved project are normalized, stripped of punctuation and common filler words, converted to TF-IDF vectors, and compared with cosine similarity (dot product divided by vector magnitudes). Scores are rounded to 0–100%. Regional keyword matching is kept strictly separate.",
  },
  {
    q: "Do I need a paid API key or account to use RelavanSee?",
    a: "No. Public GitHub search works out of the box without a key. An optional GitHub token raises rate limits, and an optional web-search API key enables Devpost/Devfolio hackathon coverage. History requires MongoDB, and analysis still works even when MongoDB is unavailable.",
  },
  {
    q: "Are my saved ideas visible to other users?",
    a: "No. Reports are scoped to a securely random session ID stored in an HttpOnly cookie. Every read and delete endpoint verifies ownership, and reports automatically expire after 7 days via a MongoDB TTL index.",
  },
];

export function LandingPage() {
  const [selectedExample, setSelectedExample] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const navigate = useNavigate();

  const currentExample = EXAMPLE_IDEAS[selectedExample] || EXAMPLE_IDEAS[0];

  function tryExample() {
    navigate("/analyze", { state: { prefill: currentExample } });
  }

  return (
    <div className="space-y-20 animate-fade-up">
      {/* Hero */}
      <section className="pt-4 text-center sm:pt-10">
        <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/30 bg-[#A78BFA]/10 px-3.5 py-1 text-xs font-medium text-[#A78BFA]">
          Built for student builders &amp; hackathon teams
        </div>
        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-[1.08] tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-6xl">
          Check your idea&apos;s originality{" "}
          <span className="bg-gradient-to-r from-[#A78BFA] via-[#C77DFF] to-[#6366F1] bg-clip-text text-transparent">
            before the world checks it for you.
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#94A3B8] sm:text-lg">
          Stop spending weeks building before checking what already exists. Describe your project idea, inspect overlapping public repositories, understand shared terms, and explore practical ways to differentiate.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/analyze"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#A78BFA] px-6 py-3.5 text-sm font-semibold text-[#080B14] transition hover:bg-[#C77DFF] sm:w-auto"
          >
            Analyze Your Idea
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <a
            href="#how-it-works"
            className="inline-flex w-full items-center justify-center rounded-xl border border-slate-700 bg-[#111827] px-6 py-3.5 text-sm font-medium text-[#F8FAFC] transition hover:border-[#A78BFA]/60 sm:w-auto"
          >
            How the Engine Works
          </a>
        </div>

        {/* Interactive example preview */}
        <div className="mx-auto mt-12 max-w-3xl rounded-2xl border border-slate-800 bg-[#111827] p-5 text-left shadow-xl sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#A78BFA]">
              Interactive Example Idea
            </span>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_IDEAS.map((ex, idx) => (
                <button
                  key={ex.label}
                  type="button"
                  onClick={() => setSelectedExample(idx)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    selectedExample === idx
                      ? "border-[#A78BFA] bg-[#A78BFA]/15 text-[#F8FAFC]"
                      : "border-slate-800 bg-[#080B14] text-[#94A3B8] hover:text-[#F8FAFC]"
                  }`}
                >
                  {ex.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-[#F8FAFC]">
                {currentExample.title}
              </h2>
              <Badge tone="secondary">{currentExample.category}</Badge>
              {currentExample.scope !== "global" && (
                <Badge tone="accent">
                  {currentExample.scope}: {currentExample.region}
                </Badge>
              )}
            </div>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              {currentExample.description}
            </p>
          </div>

          <div className="mt-4 flex items-center justify-end">
            <button
              type="button"
              onClick={tryExample}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#A78BFA]/40 bg-[#A78BFA]/10 px-4 py-2 text-xs font-semibold text-[#A78BFA] transition hover:bg-[#A78BFA]/20"
            >
              Load into Analyzer
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="space-y-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
            Workflow
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[#F8FAFC]">How It Works</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {HOW_IT_WORKS.map(({ step, icon: Icon, title, body }) => (
            <div
              key={step}
              className="rounded-2xl border border-slate-800 bg-[#111827] p-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#A78BFA]/12 text-[#A78BFA]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="text-xs font-bold text-slate-600">{step}</span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#F8FAFC]">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="space-y-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#C77DFF]">
            Capabilities
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[#F8FAFC]">
            Transparent by design
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {FEATURES.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="flex gap-4 rounded-2xl border border-slate-800 bg-[#111827] p-5"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#6366F1]/30 bg-[#6366F1]/12 text-indigo-300">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-[#F8FAFC]">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#94A3B8]">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Similarity Engine */}
      <section className="rounded-2xl border border-slate-800 bg-[#111827] p-6 sm:p-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-center">
          <div className="lg:col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#A78BFA]">
              Similarity Engine
            </p>
            <h2 className="mt-2 text-2xl font-bold text-[#F8FAFC]">
              Deterministic math, not guesswork
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
              RelavanSee normalizes text, removes stopwords and generic filler words, computes TF-IDF weights across the retrieved corpus, and calculates cosine similarity between your idea vector and each retrieved project. Heuristic bands summarize textual overlap:
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <Badge tone="success">0–29% Low</Badge>
              <Badge tone="warning">30–59% Moderate</Badge>
              <Badge tone="accent">60–79% High</Badge>
              <Badge tone="error">80–100% Very high</Badge>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#080B14] p-4 font-mono text-xs text-slate-300">
            <p className="text-[#A78BFA]">// Cosine Similarity</p>
            <p className="mt-2">score = (A · B) / (‖A‖ × ‖B‖)</p>
            <p className="mt-3 text-[#94A3B8]">
              Clamped to [0, 100]%. Regional keyword relevance is displayed separately and never modifies this score.
            </p>
          </div>
        </div>
      </section>

      {/* Honest Disclaimer */}
      <section className="flex items-start gap-3 rounded-2xl border border-[#FBBF24]/30 bg-[#FBBF24]/8 p-5 text-sm text-amber-100">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#FBBF24]" aria-hidden="true" />
        <div>
          <p className="font-semibold text-[#F8FAFC]">Honest framing &amp; limitations</p>
          <p className="mt-1 text-amber-100/85">{HONEST_DISCLAIMER}</p>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl space-y-4">
        <h2 className="text-center text-2xl font-bold text-[#F8FAFC]">
          Frequently Asked Questions
        </h2>
        <div className="space-y-2.5">
          {FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-xl border border-slate-800 bg-[#111827]"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? -1 : idx)}
                  aria-expanded={expanded}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#F8FAFC] transition hover:bg-[#171F32]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#A78BFA] transition ${expanded ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <div className="border-t border-slate-800/80 px-5 py-3.5 text-sm leading-relaxed text-[#94A3B8]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
