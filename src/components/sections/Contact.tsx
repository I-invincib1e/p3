import { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { contact, person } from '@/config/site';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { isReal } from '@/components/ui/Txt';
import { copyText } from '@/lib/clipboard';

export function Contact() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timer = useRef(0);
  const socials = contact.socials.filter((s) => isReal(s.url) && isReal(s.handle));

  const copy = async () => {
    const ok = await copyText(contact.email);
    setState(ok ? 'copied' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2200);
  };

  return (
    <section id="contact" data-tint="0.05" data-calm="1" className="relative px-5 pb-10 pt-24 md:px-10 md:pt-36" aria-labelledby="contact-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="eyebrow mb-5 flex items-center gap-3" data-animate>
              <span className="text-platinum">07</span>
              <span className="h-px w-8 bg-white/20" aria-hidden />
              Contact
            </p>
            <h2 id="contact-title" className="reveal-mask font-sans text-[12vw] font-bold uppercase leading-[0.88] tracking-[-0.05em] text-platinum sm:text-7xl md:text-[6.5rem]" data-animate>
              <span>
                Establish <br />
                <span className="text-outline">connection</span>
              </span>
            </h2>
          </div>
          <p className="max-w-sm font-display text-2xl italic leading-snug text-platinum-muted md:col-span-4 md:col-start-9" data-animate>
            Have an unusual idea, or a question about something on this page? The line is open.
          </p>
        </div>

        <a
          href={`mailto:${contact.email}`}
          className="link-grow mt-14 inline-block break-all font-display text-4xl italic leading-tight text-platinum transition-colors duration-500 hover:text-white sm:text-6xl lg:text-7xl"
          data-cursor="Write"
          data-animate
        >
          {contact.email}
        </a>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4" data-animate>
          <MagneticButton href={`mailto:${contact.email}`} className="bg-platinum px-6 py-4 text-sm font-medium text-obsidian hover:bg-white" cursor="Write">
            Write to me
            <ArrowUpRight className="h-4 w-4" />
          </MagneticButton>
          <button
            type="button"
            onClick={copy}
            className="press min-w-[9rem] py-4 text-left font-mono text-[11px] uppercase tracking-[0.22em] text-platinum-muted transition-colors duration-300 hover:text-platinum"
          >
            <span key={state} className="boot-line inline-block">
              {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy blocked' : 'Copy address'}
            </span>
          </button>
          <span className="sr-only" aria-live="polite">
            {state === 'copied' ? 'Email address copied' : state === 'failed' ? 'Copy failed, use the email link instead' : ''}
          </span>
        </div>

        {socials.length > 0 && (
          <ul className="mt-14 flex flex-wrap gap-x-10 gap-y-3" data-animate>
            {socials.map((s) => (
              <li key={s.id}>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-grow text-sm text-platinum-muted transition-colors hover:text-platinum" data-cursor="Visit">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-24 md:mt-32" data-animate aria-hidden>
          <svg viewBox="0 0 1200 190" className="w-full select-none overflow-visible">
            <text
              x="0"
              y="150"
              className="signature-path"
              fontFamily="Instrument Serif, Georgia, serif"
              fontStyle="italic"
              fontSize="178"
              fill="rgb(233 231 240 / 0.05)"
              stroke="rgb(233 231 240 / 0.28)"
              strokeWidth="0.8"
              textLength="1190"
              lengthAdjust="spacingAndGlyphs"
            >
              {person.name}
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
