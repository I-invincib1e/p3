const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1 } as const;

function Horology() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden>
      <circle cx="60" cy="60" r="52" {...stroke} strokeOpacity="0.3" />
      <g className="glyph-spin-slow" style={{ transformOrigin: '60px 60px' }}>
        {Array.from({ length: 24 }, (_, i) => (
          <line key={i} x1="60" y1="10" x2="60" y2={i % 2 ? 14 : 18} {...stroke} strokeOpacity={i % 2 ? 0.35 : 0.8} transform={`rotate(${i * 15} 60 60)`} />
        ))}
      </g>
      <g className="glyph-tick" style={{ transformOrigin: '60px 60px' }}>
        <line x1="60" y1="60" x2="60" y2="22" stroke="rgb(var(--violet-300))" strokeWidth="1" />
      </g>
      <circle cx="60" cy="60" r="2" fill="rgb(var(--violet-300))" />
    </svg>
  );
}

function Gaming() {
  const cells = [0, 1, 0, 1, 1, 1, 0, 1, 0];
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden>
      {cells.map((on, i) =>
        on ? (
          <rect
            key={i}
            x={24 + (i % 3) * 24}
            y={24 + Math.floor(i / 3) * 24}
            width="22"
            height="22"
            {...stroke}
            className="glyph-blink"
            style={{ animationDelay: `${i * 0.18}s` }}
          />
        ) : null,
      )}
    </svg>
  );
}

function SciFi() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden>
      <circle cx="60" cy="60" r="16" {...stroke} />
      <ellipse cx="60" cy="60" rx="46" ry="12" {...stroke} strokeOpacity="0.5" transform="rotate(-18 60 60)" />
      <g className="glyph-spin" style={{ transformOrigin: '60px 60px' }}>
        <circle cx="106" cy="60" r="2.5" fill="rgb(var(--iris-cyan))" />
      </g>
    </svg>
  );
}

function Story() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden>
      {[34, 50, 66, 82].map((y, i) => (
        <line key={y} x1="18" y1={y} x2={i === 3 ? 70 : 102} y2={y} {...stroke} strokeOpacity="0.6" className="glyph-write" style={{ animationDelay: `${i * 0.35}s` }} />
      ))}
    </svg>
  );
}

function Psychology() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" aria-hidden>
      {[0, 1, 2].map((i) => (
        <circle key={i} cx="60" cy="60" r="40" {...stroke} className="glyph-pulse" style={{ animationDelay: `${i * 0.9}s`, transformOrigin: '60px 60px' }} />
      ))}
      <circle cx="60" cy="60" r="3" fill="rgb(var(--iris-rose))" />
    </svg>
  );
}

const glyphs: Record<string, () => JSX.Element> = {
  Horology,
  Gaming,
  'Science fiction': SciFi,
  Storytelling: Story,
  Psychology,
};

export function InterestGlyph({ name }: { name: string }) {
  const G = glyphs[name];
  return G ? <G /> : null;
}
