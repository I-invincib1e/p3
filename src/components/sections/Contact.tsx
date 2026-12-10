import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { ArrowUpRight, Check, Copy, Terminal as TerminalIcon } from 'lucide-react';
import { contact, interests, person } from '@/config/site';
import { PLANETS } from '@/gfx/planets/planetTextures';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { InterestGlyph } from '@/components/ui/InterestGlyph';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';
import { SpaceGeometryPlate } from '@/components/ui/SpaceGeometryPlate';
import { useTerminal } from '@/components/ui/Terminal';
import { isReal } from '@/components/ui/Txt';
import { copyText } from '@/lib/clipboard';

const topics = ['Job opportunity', 'Freelance project', 'Collaboration', 'Just saying hello'] as const;

export function Contact() {
  const [interest, setInterest] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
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
  const neptune = PLANETS.neptune;

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(draftTimer.current);
    },
    [],
  );

  const onTabKey = (e: KeyboardEvent<HTMLUListElement>) => {
    const dir = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    const jump = e.key === 'Home' ? 0 : e.key === 'End' ? interests.length - 1 : -1;
    if (!dir && jump < 0) return;
    e.preventDefault();
    const next = jump >= 0 ? jump : (interest + dir + interests.length) % interests.length;
    setInterest(next);
    tabRefs.current[next]?.focus();
  };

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
    <section
      id="contact"
      data-planet="neptune"
      data-tint="0.05"
      data-calm="1"
      className="section-pad relative overflow-x-clip"
      aria-labelledby="contact-title"
    >
      {/* Half-hemisphere rotating Neptune emerging from the right outer horizon */}
      <HorizonPlanet planet="neptune" variant="edge-half" edge="right" topClass="top-6 sm:top-10" parallax={24} />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="max-w-3xl">
          <SectionHeading
            eyebrow={`${neptune.name} · ${neptune.au} · Off-Duty & Contact`}
            index={neptune.index}
            title={
              <span id="contact-title">
                Beyond code &amp; <br className="hidden sm:block" />
                <em className="italic text-platinum-muted">open signal</em>
              </span>
            }
          />
          <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-violet-200" data-animate>
            {person.availability}
          </p>
          <p className="mt-2.5 max-w-2xl text-base leading-relaxed text-platinum-muted sm:text-lg" data-animate>
            {neptune.purpose}. A final slab on what keeps me curious off-duty, paired with an open line if you are hiring or planning a build.
          </p>
        </div>

        {/* Final Slab: Off-Duty Interests */}
        <div className="mt-10 border border-white/[0.09] bg-obsidian-2/85 p-6 sm:mt-14 sm:p-8 md:p-10" data-animate>
          <div className="grid gap-8 md:grid-cols-12 md:items-center">
            <div className="md:col-span-3">
              <p className="eyebrow text-violet-200/90">Off-duty interests</p>
              <p className="mt-2 text-sm leading-relaxed text-platinum-dim">
                The rabbit holes that shape how I think about timing, systems, and storytelling.
              </p>
            </div>

            <div className="md:col-span-6">
              <ul className="flex flex-wrap gap-x-4 gap-y-2 sm:gap-x-5" role="tablist" aria-label="Interests" onKeyDown={onTabKey}>
                {interests.map((it, i) => (
                  <li key={it.name} role="presentation">
                    <button
                      ref={(el) => {
                        tabRefs.current[i] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`interest-tab-${i}`}
                      aria-selected={interest === i}
                      aria-controls="interest-panel"
                      tabIndex={interest === i ? 0 : -1}
                      onMouseEnter={() => setInterest(i)}
                      onFocus={() => setInterest(i)}
                      onClick={() => setInterest(i)}
                      className={`min-h-[44px] py-1 font-display text-[clamp(1.6rem,6vw,2.75rem)] leading-tight transition-colors duration-500 ${
                        interest === i ? 'text-platinum' : 'text-platinum-dim hover:text-platinum-muted'
                      }`}
                    >
                      {it.name}
                      {i < interests.length - 1 && <span className="text-platinum-dim">,</span>}
                    </button>
                  </li>
                ))}
              </ul>
              <p
                id="interest-panel"
                role="tabpanel"
                aria-labelledby={`interest-tab-${interest}`}
                key={interest}
                className="boot-line mt-4 max-w-xl text-base italic text-platinum-muted"
                aria-live="polite"
              >
                {interests[interest].note}
              </p>
            </div>

            <div key={`g${interest}`} className="glyph-in hidden h-32 w-32 justify-self-end text-platinum-muted md:col-span-3 md:block">
              <InterestGlyph name={interests[interest].name} />
            </div>
          </div>
        </div>

        {/* Contact Plate + Note Composer */}
        <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="flex flex-col lg:col-span-5" data-animate>
            <div className="editorial-plate flex flex-1 flex-col bg-obsidian-2/60">
              <SpaceGeometryPlate
                variant="pulsar"
                label="Plate 03 · Deep Signal"
                caption="19.87°N · 75.34°E · Open Line"
                aspectClass="aspect-[16/10] flex-1 lg:min-h-[260px]"
              />

              <div className="divide-y divide-white/[0.07] border-t border-white/[0.08]">
                {socials.map((s) => (
                  <a
                    key={s.id}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-[52px] items-center justify-between gap-4 px-5 py-3 text-sm text-platinum transition-colors hover:bg-white/[0.03] hover:text-white"
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-medium">{s.label}</span>
                      <span className="font-mono text-[11px] text-platinum-muted">{s.handle}</span>
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-platinum-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-platinum" aria-hidden />
                  </a>
                ))}

                <button
                  type="button"
                  onClick={() => openTerminal(true)}
                  className="flex min-h-[52px] w-full items-center justify-between gap-4 px-5 py-3 text-left font-mono text-[11px] uppercase tracking-[0.2em] text-platinum-muted transition-colors hover:bg-white/[0.03] hover:text-platinum"
                >
                  <span className="inline-flex items-center gap-2.5">
                    <TerminalIcon className="h-3.5 w-3.5 text-violet-300" aria-hidden />
                    Open ~/{person.alias.toLowerCase()} terminal
                  </span>
                  <span className="text-[10px] text-platinum-dim">`</span>
                </button>
              </div>
            </div>
          </div>

          <div className="border border-white/[0.09] bg-obsidian-2/45 p-6 sm:p-8 lg:col-span-7 lg:p-10" data-animate>
            {hasEmail ? (
              <div className="flex h-full flex-col justify-between gap-8">
                <div>
                  <p className="eyebrow">Direct email</p>
                  <a
                    href={`mailto:${contact.email}`}
                    className="link-grow mt-4 inline-block break-all font-display text-3xl italic leading-tight text-platinum transition-colors duration-500 hover:text-white sm:text-5xl"
                  >
                    {contact.email}
                  </a>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <MagneticButton
                    href={`mailto:${contact.email}`}
                    className="min-h-[48px] bg-platinum px-6 py-3.5 text-sm font-semibold text-obsidian hover:bg-white"
                  >
                    Write to me
                    <ArrowUpRight className="h-4 w-4" />
                  </MagneticButton>
                  <button
                    type="button"
                    onClick={copy}
                    className="press min-h-[48px] border border-white/15 px-5 py-3 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum-muted transition-colors hover:border-white/35 hover:text-platinum"
                  >
                    {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy blocked' : 'Copy address'}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleDraft} className="flex h-full flex-col justify-between">
                <div>
                  <p className="eyebrow mb-4">Quick note composer</p>
                  <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Inquiry topic">
                    {topics.map((t) => (
                      <button
                        key={t}
                        type="button"
                        role="radio"
                        aria-checked={topic === t}
                        onClick={() => setTopic(t)}
                        className={`press min-h-[44px] whitespace-nowrap border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-colors duration-300 ${
                          topic === t
                            ? 'border-violet-300/60 bg-white/[0.06] text-platinum'
                            : 'border-white/[0.1] text-platinum-muted hover:border-white/25 hover:text-platinum'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <div className="mt-7 space-y-6">
                    <label className="block">
                      <span className="eyebrow mb-2 block">Your name</span>
                      <input
                        type="text"
                        value={sender}
                        onChange={(e) => setSender(e.target.value)}
                        placeholder="Optional"
                        className="min-h-[44px] w-full border-b border-white/15 bg-transparent py-2.5 text-base text-platinum outline-none transition-colors placeholder:text-platinum-dim focus:border-violet-300"
                      />
                    </label>
                    <label className="block">
                      <span className="eyebrow mb-2 block">Message</span>
                      <textarea
                        rows={4}
                        value={note}
                        onChange={(e) => {
                          setNote(e.target.value);
                          if (draftState === 'empty') setDraftState('idle');
                        }}
                        placeholder="Tell me what you are building, exploring, or hiring for…"
                        className="w-full resize-none border-b border-white/15 bg-transparent py-2.5 text-base text-platinum outline-none transition-colors placeholder:text-platinum-dim focus:border-violet-300"
                      />
                    </label>
                  </div>
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5">
                  <MagneticButton
                    type="submit"
                    className="min-h-[48px] w-full justify-center bg-platinum px-6 py-3.5 text-sm font-semibold text-obsidian hover:bg-white sm:w-auto"
                  >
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
                  <span className="font-mono text-[11px] text-warning-300" role="status" aria-live="polite">
                    {draftState === 'empty'
                      ? 'Write a short note first.'
                      : draftState === 'copied'
                        ? 'Copied — ready to paste into GitHub, email, or DM.'
                        : ''}
                  </span>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
