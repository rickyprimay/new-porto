interface HeroFallbackProps {
  expanded?: boolean;
}

export function HeroFallback({ expanded = false }: HeroFallbackProps) {
  return (
    <div
      className={`hero-fallback ${expanded ? "hero-fallback--expanded" : ""}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 600 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="hero-fallback__svg"
      >
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#c9f73a" stopOpacity="0.18" />
            <stop offset="55%" stopColor="#e87b35" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#0a0a0b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="300" cy="300" r="240" fill="url(#coreGlow)" />
        <g
          className="hero-fallback__ring hero-fallback__ring--outer"
          stroke="rgba(242, 239, 233, 0.16)"
          strokeWidth="1"
        >
          <ellipse cx="300" cy="300" rx="220" ry="96" transform="rotate(-24 300 300)" />
        </g>
        <g
          className="hero-fallback__ring hero-fallback__ring--inner"
          stroke="rgba(232, 123, 53, 0.38)"
          strokeWidth="1.2"
        >
          <ellipse cx="300" cy="300" rx="176" ry="74" transform="rotate(32 300 300)" />
        </g>
        <polygon
          points="300,150 430,225 430,375 300,450 170,375 170,225"
          stroke={expanded ? "#c9f73a" : "rgba(242, 239, 233, 0.28)"}
          strokeWidth="1.25"
          fill="rgba(24, 26, 31, 0.65)"
        />
        <polygon
          points="300,200 386,250 386,350 300,400 214,350 214,250"
          stroke="#c9f73a"
          strokeOpacity="0.65"
          strokeWidth="1"
          fill="rgba(13, 14, 17, 0.9)"
        />
        <circle cx="486" cy="218" r="5" fill="#c9f73a" />
        <circle cx="152" cy="364" r="4.5" fill="#e87b35" />
      </svg>
    </div>
  );
}
