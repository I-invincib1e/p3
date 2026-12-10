import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { person, principles } from '@/config/site';

export function HomeHighlights() {
  return (
    <section id="highlights" data-tint="0.18" className="section-pad relative" aria-labelledby="highlights-title">
      <div className="mx-auto grid max-w-[1440px] gap-8 md:grid-cols-12">
        <div className="md:col-span-5" data-animate>
          <p className="eyebrow">02 / The way I approach things</p>
          <h2 id="highlights-title" className="mt-4 font-display text-4xl leading-tight text-platinum md:text-5xl">Start with a question.<br /><em className="text-platinum-muted">Follow it into software.</em></h2>
        </div>
        <div className="space-y-5 md:col-span-6 md:col-start-7" data-animate>
          {person.bio.map((paragraph) => <p key={paragraph} className="text-lg leading-relaxed text-platinum-muted">{paragraph}</p>)}
          <Link to="/about" className="inline-flex min-h-[44px] items-center gap-3 text-sm text-platinum">More about me <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
      <dl className="mx-auto mt-10 grid max-w-[1440px] gap-6 border-t border-white/15 pt-8 md:mt-14 md:grid-cols-3">
        {principles.map((principle, index) => <div key={principle.k} className="border-l border-white/15 pl-5" data-animate>
          <dt className="flex items-baseline gap-4"><span className="font-mono text-xs text-platinum-dim">0{index + 1}</span><span className="text-sm font-medium uppercase tracking-widest text-platinum">{principle.k}</span></dt>
          <dd className="mt-3 max-w-xs text-sm leading-relaxed text-platinum-muted">{principle.v}</dd>
        </div>)}
      </dl>
    </section>
  );
}
