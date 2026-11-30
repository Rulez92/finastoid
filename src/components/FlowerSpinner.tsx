// Pure CSS flower loader: no "use client", no motion, so it shows and spins
// before any JavaScript has loaded.
export function FlowerSpinner({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      aria-hidden="true"
      className={`animate-spin [animation-duration:2.5s] ${className}`}
    >
      <circle
        cx="100"
        cy="100"
        r="96"
        fill="none"
        stroke="#b87333"
        strokeOpacity="0.5"
        strokeWidth="1"
      />
      <g transform="translate(100 100)">
        {Array.from({ length: 12 }).map((_, i) => (
          <path
            key={i}
            transform={`rotate(${30 * i})`}
            d="M0 0 C-17 -22 -15 -56 0 -80 C15 -56 17 -22 0 0Z"
            fill={i % 2 === 0 ? "#234d2a" : "#b87333"}
            fillOpacity={i % 2 === 0 ? 0.85 : 0.55}
          />
        ))}
        <circle r="11" fill="#b87333" />
      </g>
    </svg>
  );
}