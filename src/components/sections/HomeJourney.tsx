import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { experience, interests } from '@/config/site';

export function HomeJourney() {
  const [active, setActive] = useState(experience[0].id);
  return <section className="section-pad relative" data-tint="0.24" aria-labelledby="journey-title">
    <div className="mx-auto grid max-w-[1440px] gap-10 md:grid-cols-12">
      <div className="md:col-span-4" data-animate>
        <p className="eyebrow">Between the ideas and the code</p>
        <h2 id="journey-title" className="mt-4 font-display text-4xl leading-tight md:text-5xl">Learning from<br /><em className="text-platinum-muted">real systems.</em></h2>
        <p className="mt-5 text-sm leading-relaxed text-platinum-muted">Voice conversations, commerce workflows, enterprise operations. Different contexts, the same curiosity: where does the system break, and what would make it better?</p>
        <Link to="/about" className="mt-5 inline-flex min-h-[44px] items-center gap-2 text-sm">The longer story <ArrowUpRight className="h-4 w-4" /></Link>
      </div>
      <div className="md:col-span-7 md:col-start-6">
        {experience.map((item) => <div key={item.id} className="border-t border-white/15" data-animate>
          <button type="button" aria-expanded={active === item.id} aria-controls={`journey-${item.id}`} onClick={() => setActive(active === item.id ? '' : item.id)} className="group flex min-h-[88px] w-full items-center gap-5 py-5 text-left">
            <span className="font-mono text-xs text-platinum-dim">{item.index}</span>
            <span className="flex-1"><span className="block text-lg text-platinum">{item.organization}</span><span className="mt-1 block text-xs text-platinum-muted">{item.role}</span></span>
            <span className="font-mono text-xl text-platinum-muted">{active === item.id ? '−' : '+'}</span>
          </button>
          <div id={`journey-${item.id}`} hidden={active !== item.id} className="pb-6 pl-9">
            <p className="font-mono text-[10px] uppercase tracking-widest text-platinum-muted">{item.period}</p>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-platinum-muted">{item.summary}</p>
            <div className="mt-5 flex flex-wrap gap-2">{item.areas.map((area) => <span key={area} className="border border-white/15 px-3 py-2 text-xs text-platinum">{area}</span>)}</div>
          </div>
        </div>)}
        <div className="mt-8 border-t border-white/15 pt-6" data-animate><p className="eyebrow">Away from the editor</p><p className="mt-3 max-w-xl font-display text-xl leading-relaxed text-platinum-muted">{interests.slice(0, 4).map((item) => item.name).join(' / ')}. Other ways of seeing patterns.</p></div>
      </div>
    </div>
  </section>;
}
