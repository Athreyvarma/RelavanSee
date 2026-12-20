import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Menu, X, Compass } from "lucide-react";
import { Logo } from "../common/Logo.jsx";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/analyze", label: "Analyze" },
  { to: "/history", label: "History" },
  { to: "/dashboard", label: "Dashboard" },
];

export function Navbar({ mockMode = false }) {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${
      isActive
        ? "bg-[#A78BFA]/15 text-[#A78BFA]"
        : "text-[#94A3B8] hover:bg-slate-800/70 hover:text-[#F8FAFC]"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#080B14]/90 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link to="/" aria-label="RelavanSee home">
            <Logo />
          </Link>
          {mockMode && (
            <span className="rounded-full border border-[#FBBF24]/40 bg-[#FBBF24]/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#FBBF24]">
              Sample Data Mode
            </span>
          )}
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass} end={item.to === "/"}>
              {item.label}
            </NavLink>
          ))}
          <Link
            to="/analyze"
            className="ml-3 inline-flex items-center gap-1.5 rounded-lg bg-[#A78BFA] px-3.5 py-2 text-sm font-semibold text-[#080B14] transition hover:bg-[#C77DFF]"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            Analyze Idea
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-slate-800 p-2 text-[#F8FAFC] md:hidden"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav
          aria-label="Mobile"
          className="border-t border-slate-800/80 bg-[#080B14] px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={linkClass}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
