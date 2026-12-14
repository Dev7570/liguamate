export default function LinguaMateLogo({ size = 48, showWordmark = true }) {
  return (
    <div className="inline-flex items-center gap-3.5 text-left select-none">
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_6px_18px_rgba(6,182,212,0.35)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="linguamate-badge-grad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
          <linearGradient id="linguamate-wave-grad" x1="32" y1="20" x2="32" y2="40" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>

        {/* Rounded blue-cyan badge */}
        <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#linguamate-badge-grad)" />

        {/* White speech bubble + bottom-left tail */}
        <path
          d="M21 17H43C46.866 17 50 20.134 50 24V36C50 39.866 46.866 43 43 43H26.5L18.5 50.2C17.85 50.78 16.8 50.32 16.8 49.45V42.4C15.1 41.2 14 39.2 14 37V24C14 20.134 17.134 17 21 17Z"
          fill="#FFFFFF"
        />

        {/* Audio waveform bars inside speech bubble */}
        <rect x="21.5" y="26.5" width="2.8" height="7" rx="1.4" fill="url(#linguamate-wave-grad)" />
        <rect x="26.1" y="23.5" width="2.8" height="13" rx="1.4" fill="url(#linguamate-wave-grad)" />
        <rect x="30.6" y="20.5" width="2.8" height="19" rx="1.4" fill="url(#linguamate-wave-grad)" />
        <rect x="35.1" y="23.5" width="2.8" height="13" rx="1.4" fill="url(#linguamate-wave-grad)" />
        <rect x="39.7" y="26.5" width="2.8" height="7" rx="1.4" fill="url(#linguamate-wave-grad)" />

        {/* Golden 4-point AI sparkle star at top-right */}
        <path
          d="M50 5.5C50.75 11.4 52.1 12.75 58 13.5C52.1 14.25 50.75 15.6 50 21.5C49.25 15.6 47.9 14.25 42 13.5C47.9 12.75 49.25 11.4 50 5.5Z"
          fill="#FDE047"
        />
      </svg>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <div className="text-[1.45rem] font-extrabold tracking-tight text-white">
            LinguaMate<span className="text-[#22D3EE]">AI</span>
          </div>
          <span className="mt-1 text-[0.62rem] font-medium tracking-[0.2em] text-slate-300/90 uppercase">
            SPEAK ENGLISH WITH CONFIDENCE
          </span>
        </div>
      )}
    </div>
  );
}
