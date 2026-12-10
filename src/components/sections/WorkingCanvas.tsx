import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/lib/motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const sketches = [
  { name: 'Voice', project: 'Weeber', slug: 'weeber', nodes: ['Listen', 'Understand', 'Route', 'Respond'], note: 'Intelligence is only useful when the conversation reaches the right next step.', subject: 'Voice AI · API orchestration' },
  { name: 'Automation', project: 'Nox', slug: 'nox', nodes: ['Message', 'Command', 'Action', 'Reply'], note: 'A small interaction can connect an entire chain of software.', subject: 'Event-driven Python · Command routing' },
  { name: 'Questions', project: 'CORTANA', slug: 'cortana', nodes: ['Context', 'Intent', 'Permission', 'Action?'], note: 'How much should an assistant do without asking? A question I’m exploring, not a finished product.', subject: 'Proposed concept · Not built' },
];

export function WorkingCanvas() {
  const [selected, setSelected] = useState(0);
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);
  const reduced = useReducedMotion();
  const sketch = sketches[selected];
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      if (step >= 3) setRunning(false);
      else setStep(step + 1);
    }, reduced ? 200 : 650);
    return () => window.clearTimeout(timer);
  }, [running, step, reduced]);
  return (
    <figure className="working-canvas relative min-w-0 border border-white/15 bg-obsidian-2/90 p-5 sm:p-8" aria-label="Conceptual sketches inspired by my projects">
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-muted">From my working notes</p>
        <span className="font-mono text-[10px] text-platinum-dim">0{selected + 1} / 03</span>
      </div>
      <div className="mt-5 flex gap-2" role="group" aria-label="Choose a project sketch">
        {sketches.map((item, index) => <button key={item.name} type="button" aria-pressed={selected === index} onClick={() => { setSelected(index); setStep(-1); setRunning(false); }} className={`min-h-[44px] border px-3 font-mono text-[10px] uppercase tracking-widest transition-colors ${selected === index ? 'border-platinum/50 bg-platinum/10 text-platinum' : 'border-white/10 text-platinum-muted hover:border-white/30'}`}>{item.name}</button>)}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        <button type="button" onClick={() => { setStep(-1); setRunning(true); }} disabled={running} className="min-h-[44px] border border-platinum/30 px-4 text-xs text-platinum transition-colors hover:bg-platinum/10 disabled:opacity-60">{running ? 'Following the signal…' : 'Run the sketch →'}</button>
        <span className="font-mono text-[9px] text-platinum-muted">Interactive concept · not a live service</span>
      </div>
      <div key={sketch.slug} className="working-sketch" aria-live="polite">
        <svg viewBox="0 0 480 270" className="my-3 w-full" role="img" aria-label={`${sketch.project}: ${sketch.nodes.join(' to ')}`}>
          <defs><pattern id="notebook-grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="0.7" fill="currentColor" opacity="0.15" /></pattern></defs>
          <rect width="480" height="270" fill="url(#notebook-grid)" />
          <g fill="none" stroke="currentColor" className="text-platinum" strokeOpacity="0.45">
            <path className="sketch-connection" d="M120 65 H240 Q270 65 270 95 V115 M330 150 H365 Q395 150 395 185 V220 H200 Q165 220 165 190 V175" />
            <path d="m266 108 4 7 4-7 M173 182l-8-7-8 7" />
            <rect x="32" y="38" width="136" height="54" />
            <rect x="205" y="123" width="138" height="54" />
            <rect x="40" y="122" width="138" height="54" />
            <rect x="294" y="196" width="138" height="48" />
          </g>
          {step >= 0 && <rect x={[32, 205, 40, 294][step]} y={[38, 123, 122, 196][step]} width={step === 0 ? 136 : 138} height={step === 3 ? 48 : 54} fill="rgb(var(--violet-300) / 0.15)" stroke="rgb(var(--violet-300))" className="sketch-active-node" />}
          <g fill="currentColor" className="text-platinum" fontFamily="monospace" fontSize="12" textAnchor="middle">
            <text x="100" y="70">{sketch.nodes[0]}</text><text x="274" y="155">{sketch.nodes[1]}</text><text x="109" y="154">{sketch.nodes[2]}</text><text x="363" y="225">{sketch.nodes[3]}</text>
          </g>
          <text x="240" y="36" fill="currentColor" className="text-platinum-muted" fontFamily="monospace" fontSize="9">INPUT → SYSTEM → CONSEQUENCE</text>
        </svg>
        <div className="mb-4 grid grid-cols-4 gap-1" role="group" aria-label="Inspect each stage">{sketch.nodes.map((node, index) => <button key={node} type="button" aria-pressed={step === index} onClick={() => { setRunning(false); setStep(index); }} className={`min-h-[44px] border-b px-1 text-[10px] transition-colors ${step === index ? 'border-violet-300 text-platinum' : 'border-white/15 text-platinum-muted hover:border-platinum/50'}`}>{node}</button>)}</div>
        <p role="status" className="mb-4 min-h-[1.5em] text-xs text-platinum-muted">{step < 0 ? 'Run a signal through the sketch, or inspect a stage.' : `${sketch.nodes[step]} — stage ${step + 1} of this conceptual workflow.`}</p>
        <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-platinum-dim">Conceptual sketch · {sketch.subject}</p>
        <p className="mt-4 min-h-[3.6em] font-display text-xl italic leading-snug text-platinum sm:text-2xl">“{sketch.note}”</p>
        <figcaption className="mt-6 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
          <span className="text-xs text-platinum-muted">A glimpse into the thinking, not a product screenshot.</span>
          <Link to={`/projects/${sketch.slug}`} className="inline-flex min-h-[44px] shrink-0 items-center gap-2 text-xs text-platinum">{sketch.project}<ArrowUpRight className="h-3.5 w-3.5" /></Link>
        </figcaption>
      </div>
    </figure>
  );
}
