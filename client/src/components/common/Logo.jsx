export function Logo({ size = 28, showWordmark = true }) {
  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="10"
          fill="#111827"
          stroke="rgba(167,139,250,0.45)"
          strokeWidth="1.5"
        />
        <circle cx="14.5" cy="18" r="7.5" stroke="#A78BFA" strokeWidth="2.2" />
        <circle cx="21.5" cy="18" r="7.5" stroke="#6366F1" strokeWidth="2.2" />
        <circle cx="18" cy="18" r="2.2" fill="#C77DFF" />
      </svg>
      {showWordmark && (
        <span className="text-lg font-bold tracking-tight text-[#F8FAFC]">
          Relavan<span className="text-[#A78BFA]">See</span>
        </span>
      )}
    </span>
  );
}
