import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { contact } from '@/config/site';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { RollingText } from '@/components/ui/RollingText';
import { isReal } from '@/components/ui/Txt';

export function HomeCompactContact() {
  const github = contact.socials.find((s) => s.id === 'github' && isReal(s.url));

  return (
    <section
      id="contact"
      data-tint="0.05"
      data-calm="1"
      className="section-pad relative overflow-x-clip"
      aria-labelledby="compact-contact-title"
    >
      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="border-t border-white/15 py-8 sm:py-10 md:py-12" data-animate>
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="eyebrow">04 / Next conversation</p>
              <h2
                id="compact-contact-title"
                className="mt-4 text-balance font-display text-[clamp(2rem,5vw,3.6rem)] leading-[1.04] tracking-[-0.025em] text-platinum"
              >
                Good work starts{' '}
                <br />
                with a <em className="italic text-platinum-muted">conversation.</em>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-platinum-muted sm:text-base">
                Have an AI engineering role, product idea, or systems problem worth exploring? Send a brief note and
                let’s see if it’s a fit.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap lg:col-span-5 lg:justify-end">
              <MagneticButton
                to="/contact"
                className="roll-trigger min-h-[48px] w-full justify-center whitespace-nowrap bg-platinum px-6 py-3.5 text-sm font-semibold text-obsidian hover:bg-white sm:w-auto"
              >
                <RollingText text="Get in touch" />
                <ArrowRight className="h-4 w-4" aria-hidden />
              </MagneticButton>

              {github && (
                <a
                  href={github.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="press inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap border border-white/[0.14] bg-obsidian/70 px-5 py-3 font-mono text-[10.5px] uppercase tracking-[0.2em] text-platinum-muted transition-colors hover:border-white/35 hover:text-platinum"
                >
                  GitHub {github.handle}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
