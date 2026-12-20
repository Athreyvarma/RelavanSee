import { Database } from "lucide-react";
import { HONEST_DISCLAIMER } from "../../constants/content.js";
import { Logo } from "../common/Logo.jsx";

export function Footer({ health }) {
  const dbLabel =
    health?.database === "connected"
      ? "MongoDB connected"
      : health?.database === "checking"
        ? "Checking database..."
        : "MongoDB unavailable (analysis still works)";

  return (
    <footer className="mt-16 border-t border-slate-800/80 bg-[#080B14] no-print">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-start md:justify-between">
        <div className="max-w-xl">
          <Logo size={24} />
          <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">
            {HONEST_DISCLAIMER}
          </p>
        </div>

        <div className="flex flex-col items-start gap-2 text-xs text-[#94A3B8] md:items-end">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-[#111827] px-3 py-1">
            <Database
              className={`h-3.5 w-3.5 ${
                health?.database === "connected" ? "text-[#34D399]" : "text-[#FBBF24]"
              }`}
              aria-hidden="true"
            />
            {dbLabel}
          </span>
          <span>Saved history expires automatically after 7 days.</span>

        </div>
      </div>
    </footer>
  );
}
