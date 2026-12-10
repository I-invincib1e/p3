import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { person } from '@/config/site';

export function HomeHighlights() {
  return (
    <section id="highlights" data-planet="mercury" data-tint="0.18" className="section-pad relative" aria-labelledby="highlights-title">
      <div className="mx-auto grid max-w-[1440px] gap-8 md:grid-cols-12">
        <div className="md:col-span-5" data-animate>
          <p className="eyebrow">A little about me</p>
          <h2 id="highlights-title" className="mt-4 font-display text-4xl leading-tight text-platinum md:text-5xl">Intelligent systems.<br /><em className="text-platinum-muted">Human curiosity.</em></h2>
        </div>
        <div className="space-y-5 md:col-span-6 md:col-start-7" data-animate>
          {person.bio.map((paragraph) => <p key={paragraph} className="text-lg leading-relaxed text-platinum-muted">{paragraph}</p>)}
          <Link to="/about" className="inline-flex min-h-[44px] items-center gap-3 text-sm text-platinum">More about me <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </section>
  );
}
