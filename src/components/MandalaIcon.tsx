export function MandalaIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="0.6"
    >
      <circle cx="100" cy="100" r="95" />
      <circle cx="100" cy="100" r="75" />
      <circle cx="100" cy="100" r="55" />
      <circle cx="100" cy="100" r="35" />
      <circle cx="100" cy="100" r="15" />
      {Array.from({ length: 16 }).map((_, i) => {
        const a = (i * Math.PI * 2) / 16;
        return (
          <line
            key={i}
            x1={100 + Math.cos(a) * 15}
            y1={100 + Math.sin(a) * 15}
            x2={100 + Math.cos(a) * 95}
            y2={100 + Math.sin(a) * 95}
          />
        );
      })}
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI * 2) / 8;
        const x = 100 + Math.cos(a) * 55;
        const y = 100 + Math.sin(a) * 55;
        return <circle key={i} cx={x} cy={y} r="8" />;
      })}
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI * 2) / 12 + Math.PI / 12;
        const x = 100 + Math.cos(a) * 75;
        const y = 100 + Math.sin(a) * 75;
        return <path key={i} d={`M ${x} ${y} a 6 6 0 1 1 0.1 0`} />;
      })}
    </svg>
  );
}

export function OmSymbol({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} fill="currentColor">
      <text x="50" y="72" textAnchor="middle" fontSize="72" fontFamily="serif">
        ॐ
      </text>
    </svg>
  );
}
