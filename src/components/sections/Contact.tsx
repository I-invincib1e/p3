import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, Check, Copy, Terminal as TerminalIcon } from 'lucide-react';
import { contact, person } from '@/config/site';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { useTerminal } from '@/components/ui/Terminal';
import { isReal } from '@/components/ui/Txt';
import { copyText } from '@/lib/clipboard';

const topics = ['Job opportunity', 'Freelance project', 'Collaboration', 'Just saying hello'] as const;

export function Contact() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [topic, setTopic] = useState<(typeof topics)[number]>('Job opportunity');
  const [sender, setSender] = useState('');
  const [note, setNote] = useState('');
  const [draftState, setDraftState] = useState<'idle' | 'copied' | 'empty'>('idle');
  const timer = useRef(0);
  const draftTimer = useRef(0);
  const { setOpen: openTerminal } = useTerminal();
  const hasEmail = isReal(contact.email);
  const socials = contact.socials.filter((s) => isReal(s.url) && isReal(s.handle));

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(draftTimer.current);
    },
    [],
  );

  const copy = async () => {
    const ok = await copyText(contact.email);
    setState(ok ? 'copied' : 'failed');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2200);
  };

  const handleDraft = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = note.trim();
    if (!trimmed) {
      setDraftState('empty');
      return;
    }
    const formatted = [`Subject: [${topic}] Note for ${person.name}`, sender.trim() ? `From: ${sender.trim()}` : '', '', trimmed]
      .filter((line, idx, arr) => line !== '' || (idx > 0 && arr[idx - 1] !== ''))
      .join('\n');
    const ok = await copyText(formatted);
    setDraftState(ok ? 'copied' : 'idle');
    window.clearTimeout(draftTimer.current);
    draftTimer.current = window.setTimeout(() => setDraftState('idle'), 2600);
  };

  return (
    <section id="contact" data-tint="0.05" data-calm="1" className="relative px-5 pb-10 pt-24 md:px-10 md:pt-36" aria-labelledby="contact-title">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <p className="eyebrow mb-5 flex items-center gap-3" data-animate>
              <span className="text-platinum tabular-nums">08</span>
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
          <div className="md:col-span-4 md:col-start-9" data-animate>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-violet-200">{person.availability}</p>
            <p className="mt-4 max-w-sm font-display text-2xl italic leading-snug text-platinum-muted">
              Hiring for a software role, planning a freelance build, or exploring an AI workflow? The line is open.
            </p>
          </div>
        </div>

        {hasEmail ? (
          <>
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
          </>
        ) : (
          <form onSubmit={handleDraft} className="mt-14 max-w-2xl border-t border-white/[0.08] pt-10" data-animate>
            <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Inquiry topic">
              {topics.map((t) => (
                <button
                  key={t}
                  type="button"
                  role="radio"
                  aria-checked={topic === t}
                  onClick={() => setTopic(t)}
                  className={`press whitespace-nowrap border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                    topic === t
                      ? 'border-platinum/60 bg-white/[0.06] text-platinum'
                      : 'border-white/[0.08] text-platinum-muted hover:border-white/20 hover:text-platinum'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow mb-2 block">Your name</span>
                <input
                  type="text"
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  placeholder="Optional"
                  className="w-full border-b border-white/15 bg-transparent py-3 text-base text-platinum outline-none transition-colors placeholder:text-platinum-dim focus:border-violet-300"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="eyebrow mb-2 block">Message</span>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => {
                    setNote(e.target.value);
                    if (draftState === 'empty') setDraftState('idle');
                  }}
                  placeholder="Tell me what you are building, exploring, or curious about…"
                  className="w-full resize-none border-b border-white/15 bg-transparent py-3 text-base text-platinum outline-none transition-colors placeholder:text-platinum-dim focus:border-violet-300"
                />
              </label>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <MagneticButton type="submit" className="bg-platinum px-6 py-4 text-sm font-medium text-obsidian hover:bg-white" cursor="Copy">
                {draftState === 'copied' ? (
                  <>
                    Draft copied <Check className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Copy formatted note <Copy className="h-4 w-4" />
                  </>
                )}
              </MagneticButton>
              <button
                type="button"
                onClick={() => openTerminal(true)}
                className="link-grow inline-flex items-center gap-2 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum-muted transition-colors hover:text-platinum"
              >
                <TerminalIcon className="h-3.5 w-3.5" aria-hidden /> Open terminal
              </button>
              <span className="font-mono text-[11px] text-warning-300" role="status" aria-live="polite">
                {draftState === 'empty' ? 'Write a short note first.' : draftState === 'copied' ? 'Ready to paste into your preferred channel.' : ''}
              </span>
            </div>
          </form>
        )}

        {socials.length > 0 && (
          <ul className="mt-14 flex flex-wrap gap-x-10 gap-y-3" data-animate>
            {socials.map((s) => (
              <li key={s.id}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-grow inline-flex items-center gap-2 text-sm text-platinum transition-colors hover:text-white"
                  data-cursor="Visit"
                >
                  <span>{s.label}</span>
                  <span className="font-mono text-[11px] text-platinum-muted">{s.handle}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-platinum-muted" aria-hidden />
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
