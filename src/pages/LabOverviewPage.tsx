import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { SubpageShell } from '@/components/layout/SubpageShell';
import { person } from '@/config/site';

const rooms = [
  { title: 'Experiments', to: '/lab/experiments', label: 'Interactive studies', description: 'Graphics, mathematical surfaces, and simulations. Things I make to understand how they work.' },
  { title: 'AI Explorations', to: '/lab/ai', label: 'Demonstrations & prototypes', description: 'Explore voice and automation workflows through interactive demonstrations—not production performance claims.' },
  { title: 'Interface Collection', to: '/lab/interfaces', label: 'Reusable studies', description: 'Buttons, cards, motion, and navigation ideas with interactive previews and copyable examples.' },
  { title: 'Behind the Portfolio', to: '/lab/design-system', label: 'Design notes', description: 'The colours, typography, motion, and visual rules that hold this personal space together.' },
  { title: 'Mental OS', to: '/lab/mental-os', label: 'Personal experiment', description: 'A playful character sheet: interests, learning, speculative quests, and an escapement.' },
];

export function LabOverviewPage() {
  return (
    <SubpageShell route="/lab" title={`LAB — ${person.name}`} description="My space for experiments, AI explorations, and the ideas behind this portfolio." defaultTint={0.7} nextRoute={{ to: '/work', label: 'Return to my work' }}>
      <section className="section-pad" aria-labelledby="lab-overview-title">
        <div className="mx-auto max-w-6xl">
          <p className="eyebrow">Personal laboratory</p>
          <h1 id="lab-overview-title" className="mt-5 font-display text-6xl leading-none text-platinum md:text-8xl">Things I make<br /><em className="text-platinum-muted">to understand.</em></h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-platinum-muted">Away from selected work, this is where I try ideas, explore unfamiliar systems, and take things apart. Pick a room. There’s no required order.</p>
          <div className="mt-8 max-w-2xl border-l border-white/20 pl-5 text-sm leading-relaxed text-platinum-muted">
            <p>Original examples and Helios code are free for personal and commercial use under the MIT licence. Keep the copyright and permission notice; third-party libraries, fonts, and assets retain their own terms.</p>
            <a href="/lab-license.txt" className="inline-flex min-h-[44px] items-center text-platinum underline underline-offset-4">Read the reuse licence</a>
            <p>Reuse review: simple interface examples are the best starting point. Portfolio backgrounds may require supporting artwork helpers. Performance varies by device; these are studies, not independently benchmarked guarantees.</p>
          </div>
          <div className="mt-12 border-t border-white/15">
            {rooms.map((room, index) => (
              <Link key={room.to} to={room.to} className="group grid gap-4 border-b border-white/15 py-8 transition-colors hover:bg-white/[0.03] md:grid-cols-[48px_1fr_1fr_24px]">
                <span className="font-mono text-xs text-platinum-dim">0{index + 1}</span>
                <div><p className="eyebrow">{room.label}</p><h2 className="mt-2 font-display text-3xl text-platinum">{room.title}</h2></div>
                <p className="max-w-md text-sm leading-relaxed text-platinum-muted">{room.description}</p>
                <ArrowUpRight className="h-5 w-5 text-platinum-muted transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
          <Link to="/work" className="mt-8 inline-flex min-h-[44px] items-center text-sm text-platinum">Looking for my projects? View selected work.</Link>
        </div>
      </section>
    </SubpageShell>
  );
}
