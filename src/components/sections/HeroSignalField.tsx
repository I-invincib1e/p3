import { useRef } from 'react';
import { useReducedMotion } from '@/lib/motion';

export function HeroSignalField() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  return <div className="hero-field relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden md:min-h-[360px]" onPointerMove={(event) => {
    if (reduced || event.pointerType === 'touch' || !ref.current) return;
    const rect = event.currentTarget.getBoundingClientRect();
    ref.current.style.transform = `translate(${((event.clientX - rect.left) / rect.width - 0.5) * 24}px, ${((event.clientY - rect.top) / rect.height - 0.5) * 16}px)`;
  }} onPointerLeave={() => { if (ref.current) ref.current.style.transform = ''; }} aria-hidden="true">
    <div ref={ref} className="hero-field-pointer absolute inset-0">
      <svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="hero-signal-ink" x1="0" y1="0" x2="1" y2="1"><stop stopColor="rgb(var(--platinum))" stopOpacity="0.08" /><stop offset="0.35" stopColor="rgb(var(--violet-300))" stopOpacity="0.8" /><stop offset="0.62" stopColor="rgb(var(--platinum))" stopOpacity="0.9" /><stop offset="1" stopColor="rgb(var(--violet-300))" stopOpacity="0.1" /></linearGradient>
          <radialGradient id="hero-signal-haze"><stop stopColor="rgb(var(--violet-400))" stopOpacity="0.13" /><stop offset="1" stopColor="rgb(var(--violet-400))" stopOpacity="0" /></radialGradient>
        </defs>
        <ellipse cx="600" cy="260" rx="390" ry="230" fill="url(#hero-signal-haze)" />
        <g stroke="rgb(var(--platinum))" strokeOpacity="0.12" fill="none"><path d="M0 260H1200M600 0V520" strokeDasharray="2 12" /><path d="M120 130H290L390 210M1080 390H900L805 310M140 410H320L415 320" /><circle cx="290" cy="130" r="3" /><circle cx="900" cy="390" r="3" /></g>
        <g className="hero-signal-ribbons" fill="none" stroke="url(#hero-signal-ink)" strokeWidth="1.1">
          {Array.from({ length: 34 }, (_, index) => {
            const shift = index * 5;
            return <path key={index} d={`M${250 + shift * 0.3} ${260 - shift * 0.25} C${310 + shift} ${30 + shift * 0.25}, ${880 - shift} ${45 + shift}, ${930 - shift * 0.25} ${260 + shift * 0.15} C${850 - shift} ${490 - shift}, ${350 + shift * 0.3} ${485 - shift * 0.6}, ${250 + shift * 0.3} ${260 - shift * 0.25}`} />;
          })}
        </g>
      </svg>
    </div>
    <div className="pointer-events-none absolute inset-x-0 bottom-5 flex justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-platinum-muted"><span>Intelligence / in motion</span><span className="hidden sm:block">An open-ended signal</span></div>
  </div>;
}
