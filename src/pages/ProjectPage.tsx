import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { findProject, kindLabels, projects } from '@/config/projects';
import { person } from '@/config/site';
import { ShaderPreview } from '@/gfx/ShaderPreview';
import { KindBadge } from '@/components/ui/KindBadge';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { isReal } from '@/components/ui/Txt';
import { useDocumentMeta } from '@/lib/meta';
import { useRevealOnScroll } from '@/lib/useInView';
import { useAchievements } from '@/lib/achievements';
import { useBus } from '@/lib/bus';
import { useGoSection } from '@/lib/navigation';
import { hasHomeScroll } from '@/lib/scroll';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function ProjectPage() {
  const { slug } = useParams();
  const project = findProject(slug);
  if (!project) return <NotFoundPage />;
  return <ProjectView key={project.slug} slug={project.slug} />;
}

function ProjectView({ slug }: { slug: string }) {
  const project = findProject(slug)!;
  const i = projects.indexOf(project);
  const prev = projects[(i - 1 + projects.length) % projects.length];
  const next = projects[(i + 1) % projects.length];
  const bus = useBus();
  const goSection = useGoSection();
  const { unlock } = useAchievements();
  const cameFromHome = hasHomeScroll();
  const backTo = cameFromHome ? '/' : '/work';
  const stack = project.stack.filter(isReal);
  const links = project.links.filter((l) => isReal(l.url));
  const details = [
    ['Role', project.role],
    ['Period', project.period],
    ['Status', project.status],
    ['Type', kindLabels[project.kind].hint],
  ].filter(([, v]) => isReal(v));

  useDocumentMeta(`${project.name} — ${person.name}`, `${project.name}: ${project.summary} (${kindLabels[project.kind].label})`);
  useRevealOnScroll([slug]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    bus.tint.target = 0.2 + project.mode * 0.27;
    unlock('project');
  }, [project, bus, unlock]);

  return (
    <main id="main" className="page-enter relative z-10 px-5 pb-24 pt-28 md:px-10 md:pt-32">
      <article className="mx-auto max-w-[1440px]">
        <Link to={backTo} className="link-grow inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum-muted hover:text-platinum">
          <ArrowLeft className="h-3.5 w-3.5" /> {cameFromHome ? 'Back to home' : 'Back to work'}
        </Link>

        <header className="mt-10 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <div className="flex flex-wrap items-center gap-4">
              <KindBadge kind={project.kind} />
            </div>
            <h1 className="mt-6 font-display text-6xl leading-[0.92] tracking-tight text-platinum md:text-8xl lg:text-[9rem]">{project.name}</h1>
          </div>
          <p className="text-lg leading-relaxed text-platinum-muted md:col-span-4">{project.summary}</p>
        </header>

        <ShaderPreview mode={project.mode} image={project.image} alt={project.imageAlt} className="mt-12 aspect-[4/3] md:mt-16 md:aspect-[21/9]" intensity={0.8} />

        <dl className="mt-12 grid grid-cols-2 gap-8 py-8 md:grid-cols-4">
          {details.map(([k, v]) => (
            <div key={k}>
              <dt className="eyebrow mb-2">{k}</dt>
              <dd className="text-sm text-platinum">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-20 grid gap-16 md:grid-cols-12 md:gap-8">
          <section className="md:col-span-7" aria-labelledby="overview">
            <h2 id="overview" className="eyebrow mb-6">
              Overview
            </h2>
            {project.overview.filter(isReal).map((p, idx) => (
              <p
                key={idx}
                className={idx === 0 ? 'text-2xl leading-snug text-platinum md:text-3xl' : 'mt-6 text-lg leading-relaxed text-platinum-muted'}
                data-animate
              >
                {p}
              </p>
            ))}
          </section>

          <aside className="space-y-12 md:col-span-4 md:col-start-9">
            <div data-animate>
              <h2 className="eyebrow mb-4">What it explores</h2>
              <ul className="space-y-2">
                {project.explores.map((e) => (
                  <li key={e} className="flex items-center gap-3 font-display text-2xl italic text-platinum">
                    <span className="h-px w-6 bg-platinum-dim" aria-hidden /> {e}
                  </li>
                ))}
              </ul>
            </div>
            {stack.length > 0 && (
              <div data-animate>
                <h2 className="eyebrow mb-4">Stack</h2>
                <p className="font-mono text-[11px] uppercase leading-loose tracking-[0.18em] text-platinum-muted">{stack.join('  /  ')}</p>
              </div>
            )}
            {links.length > 0 && (
              <div data-animate>
                <h2 className="eyebrow mb-4">Links</h2>
                <ul className="space-y-3">
                  {links.map((l) =>
                    l.url.startsWith('/#') ? (
                      <li key={l.label}>
                        <button
                          type="button"
                          onClick={() => goSection(l.url.slice(2))}
                          className="group flex w-full items-center justify-between border-b border-white/10 pb-3 text-left text-sm text-platinum hover:text-white"
                        >
                          {l.label} <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-spring group-hover:rotate-45" />
                        </button>
                      </li>
                    ) : l.url.startsWith('/') ? (
                      <li key={l.label}>
                        <Link to={l.url} className="group flex items-center justify-between border-b border-white/10 pb-3 text-sm text-platinum hover:text-white">
                          {l.label} <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-spring group-hover:rotate-45" />
                        </Link>
                      </li>
                    ) : (
                      <li key={l.label}>
                        <a href={l.url} target="_blank" rel="noopener noreferrer" className="group flex items-center justify-between border-b border-white/10 pb-3 text-sm text-platinum hover:text-white">
                          {l.label} <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-spring group-hover:rotate-45" />
                        </a>
                      </li>
                    ),
                  )}
                </ul>
              </div>
            )}
          </aside>
        </div>

        {project.kind === 'live' && (
          <div className="mt-20" data-animate>
            <Link to="/lab" className="inline-block">
              <MagneticButton className="bg-platinum px-6 py-4 text-sm font-medium text-obsidian hover:bg-white">
                Step into the /lab Library <ArrowUpRight className="h-4 w-4" />
              </MagneticButton>
            </Link>
          </div>
        )}

        <nav className="mt-32 grid border-t border-white/[0.06] md:grid-cols-2" aria-label="More projects">
          {[
            { p: prev, dir: 'Previous', Icon: ArrowLeft },
            { p: next, dir: 'Next', Icon: ArrowRight },
          ].map(({ p, dir, Icon }, idx) => (
            <Link
              key={dir}
              to={`/projects/${p.slug}`}
              className={`group flex flex-col gap-3 py-10 ${idx === 1 ? 'md:items-end md:border-l md:border-white/[0.06] md:text-right' : ''}`}
              data-cursor={dir}
            >
              <span className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum-muted">
                {idx === 0 && <Icon className="h-3.5 w-3.5" />}
                {dir} experiment
                {idx === 1 && <Icon className="h-3.5 w-3.5" />}
              </span>
              <span className="font-display text-4xl text-platinum-muted transition-colors duration-500 group-hover:text-platinum md:text-6xl md:px-8">
                {p.name}
              </span>
            </Link>
          ))}
        </nav>
      </article>
    </main>
  );
}
