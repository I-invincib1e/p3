import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, Cpu, Play, RotateCcw, Terminal as TerminalIcon } from 'lucide-react';
import { ChapterEyebrow } from '@/components/ui/ChapterEyebrow';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { HorizonPlanet } from '@/gfx/planets/PlanetSphere';
import { useGoSection } from '@/lib/navigation';

type StageStep = {
  id: string;
  phase: 'Trigger' | 'AI / Logic' | 'Integration' | 'Output';
  title: string;
  latencyMs: number;
  summary: string;
  rationale: string;
  payload: Record<string, unknown>;
};

type WorkflowBlueprint = {
  id: string;
  label: string;
  domain: string;
  headline: string;
  impact: string;
  steps: StageStep[];
};

const blueprints: WorkflowBlueprint[] = [
  {
    id: 'voice-ai',
    label: 'Voice AI Receptionist',
    domain: 'Weeber · Conversational SaaS',
    headline: 'Inbound phone call to structured appointment booking',
    impact: 'Eliminates missed calls by classifying caller intent in real time, checking live calendar slots, and dispatching CRM summaries.',
    steps: [
      {
        id: 'call-in',
        phase: 'Trigger',
        title: 'Inbound SIP / Call Webhook',
        latencyMs: 110,
        summary: 'Streams caller audio frames into real-time speech-to-text with voice activity detection.',
        rationale: 'Low-latency chunking keeps conversational turn-taking natural without awkward dead air.',
        payload: {
          event: 'call.connected',
          caller: '+91-98xxx-xxxx1',
          transcript_chunk: 'Hi, can I book a dental consultation tomorrow around 4 PM?',
          vad_confidence: 0.96,
        },
      },
      {
        id: 'intent',
        phase: 'AI / Logic',
        title: 'Intent & Slot Extraction',
        latencyMs: 240,
        summary: 'Extracts structured booking intent, requested time window, and verifies required caller details.',
        rationale: 'Strict schema validation stops hallucinated tool calls before touching any production booking API.',
        payload: {
          intent: 'appointment.create',
          entities: { service: 'consultation', date: 'tomorrow', preferred_hour: '16:00' },
          next_tool: 'calendar.check_availability',
        },
      },
      {
        id: 'calendar',
        phase: 'Integration',
        title: 'Calendar & CRM Tool Call',
        latencyMs: 185,
        summary: 'Queries available slots, locks the 4:00 PM slot atomically, and upserts the lead in CRM.',
        rationale: 'Idempotency keys guarantee a retried webhook never double-books a customer.',
        payload: {
          slot_locked: '2026-08-19T16:00:00+05:30',
          crm_contact_id: 'lead_8491',
          status: 'confirmed',
        },
      },
      {
        id: 'reply',
        phase: 'Output',
        title: 'Voice Reply & Operator Digest',
        latencyMs: 130,
        summary: 'Synthesizes natural spoken confirmation and sends a concise summary to the clinic dashboard.',
        rationale: 'Operators get full transcript visibility and a one-click override if a human needs to step in.',
        payload: {
          spoken_reply: 'You are booked for tomorrow at 4 PM. I have sent a confirmation message.',
          total_turn_ms: 665,
          escalated: false,
        },
      },
    ],
  },
  {
    id: 'shopify-ops',
    label: 'Shopify Storefront Sync',
    domain: 'Freelance Commerce · Automation',
    headline: 'Paid storefront order to automated fulfillment & alert routing',
    impact: 'Replaces repetitive spreadsheet copy-pasting with deterministic webhook routing across inventory, shipping, and merchant alerts.',
    steps: [
      {
        id: 'order-paid',
        phase: 'Trigger',
        title: 'Shopify orders/paid Webhook',
        latencyMs: 95,
        summary: 'Verifies HMAC signature on incoming Shopify webhook and normalizes line-item metadata.',
        rationale: 'Cryptographic signature verification prevents forged payloads from triggering fulfillment.',
        payload: {
          topic: 'orders/paid',
          order_id: '#IN-4082',
          hmac_verified: true,
          items: [{ sku: 'CHR-OBSIDIAN-42', qty: 1 }],
        },
      },
      {
        id: 'rules',
        phase: 'AI / Logic',
        title: 'SKU & Fulfillment Router',
        latencyMs: 140,
        summary: 'Checks regional warehouse stock, flags custom engravings, and picks the optimal courier lane.',
        rationale: 'Deterministic rules handle 95% of orders instantly while routing exceptions for review.',
        payload: {
          warehouse: 'WEST-MH-01',
          custom_flag: false,
          courier_lane: 'express_air',
          risk_score: 'low',
        },
      },
      {
        id: 'erp',
        phase: 'Integration',
        title: 'Courier Label & Inventory Sync',
        latencyMs: 260,
        summary: 'Generates AWB tracking number, decrements stock count, and attaches fulfillment to Shopify.',
        rationale: 'Keeping Shopify and warehouse inventory synchronized eliminates overselling during drops.',
        payload: {
          awb_number: 'EXP99284102IN',
          shopify_fulfillment: 'created',
          stock_remaining: 14,
        },
      },
      {
        id: 'notify',
        phase: 'Output',
        title: 'Customer & Merchant Dispatch',
        latencyMs: 90,
        summary: 'Sends branded tracking notification to buyer and logs clean audit row for daily reconciliation.',
        rationale: 'Proactive tracking updates cut "where is my order?" support tickets dramatically.',
        payload: {
          customer_notified: true,
          channel: 'email + whatsapp',
          pipeline_ms: 585,
        },
      },
    ],
  },
  {
    id: 'agent-relay',
    label: 'Telegram Agent Relay',
    domain: 'Nox / Bagent · Autonomous Tooling',
    headline: 'Chat command to multi-step Python agent execution & audit log',
    impact: 'Lets teams trigger backend scripts, summarize logs, and orchestrate multi-provider LLM tasks straight from Telegram.',
    steps: [
      {
        id: 'tg-cmd',
        phase: 'Trigger',
        title: 'Authorized Telegram Command',
        latencyMs: 75,
        summary: 'Validates sender allowlist, parses command flags, and creates an isolated run context.',
        rationale: 'Strict allowlist + scoped permissions ensure bots can never run unauthorized commands.',
        payload: {
          command: '/briefing --repo bagent --last 24h',
          sender: '@I-invincib1e',
          authorized: true,
        },
      },
      {
        id: 'planner',
        phase: 'AI / Logic',
        title: 'Task Graph Planner',
        latencyMs: 215,
        summary: 'Selects the right tools (GitHub diff reader, error log parser) and enforces token budget limits.',
        rationale: 'Explicit step budgets prevent infinite agent loops and keep API costs predictable.',
        payload: {
          plan: ['fetch_recent_commits', 'scan_ci_failures', 'synthesize_digest'],
          max_steps: 4,
          provider: 'multi-provider-router',
        },
      },
      {
        id: 'runner',
        phase: 'Integration',
        title: 'Sandboxed Tool Execution',
        latencyMs: 310,
        summary: 'Executes read-only API calls asynchronously and aggregates structured diagnostics.',
        rationale: 'Async concurrency keeps multi-source data gathering fast and resilient to single timeouts.',
        payload: {
          commits_read: 6,
          failed_checks: 0,
          open_prs: 2,
          runtime: 'python-asyncio',
        },
      },
      {
        id: 'digest',
        phase: 'Output',
        title: 'Structured Chat Digest',
        latencyMs: 105,
        summary: 'Replies with a concise Markdown briefing and stores a traceable execution record.',
        rationale: 'Every automated action leaves a clear, replayable trail for debugging and trust.',
        payload: {
          delivered_to: 'ops_channel',
          summary_lines: 5,
          elapsed_ms: 705,
          audit_saved: true,
        },
      },
    ],
  },
];

export function WorkflowPlayground() {
  const [bpIdx, setBpIdx] = useState(0);
  const [selectedStep, setSelectedStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);
  const [activeRunStep, setActiveRunStep] = useState<number | null>(null);
  const timersRef = useRef<number[]>([]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const goSection = useGoSection();

  const bp = blueprints[bpIdx];
  const inspected = bp.steps[selectedStep] ?? bp.steps[0];
  const totalLatency = bp.steps.reduce((acc, s) => acc + s.latencyMs, 0);

  const clearTimers = () => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const switchBlueprint = (idx: number) => {
    clearTimers();
    setBpIdx(idx);
    setSelectedStep(0);
    setRunning(false);
    setCompletedCount(0);
    setActiveRunStep(null);
    tabRefs.current[idx]?.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
  };

  const runSimulation = () => {
    clearTimers();
    setRunning(true);
    setCompletedCount(0);
    setActiveRunStep(0);
    setSelectedStep(0);

    let elapsed = 0;
    bp.steps.forEach((step, idx) => {
      const startAt = elapsed;
      const duration = Math.max(420, Math.min(720, step.latencyMs * 2.4));

      const tStart = window.setTimeout(() => {
        setActiveRunStep(idx);
        setSelectedStep(idx);
      }, startAt);

      const tDone = window.setTimeout(() => {
        setCompletedCount(idx + 1);
        if (idx === bp.steps.length - 1) {
          setActiveRunStep(null);
          setRunning(false);
        }
      }, startAt + duration);

      timersRef.current.push(tStart, tDone);
      elapsed += duration + 110;
    });
  };

  const resetSimulation = () => {
    clearTimers();
    setRunning(false);
    setCompletedCount(0);
    setActiveRunStep(null);
    setSelectedStep(0);
  };

  return (
    <section
      id="workflows"
      data-planet="uranus"
      data-tint="0.6"
      data-calm="0.4"
      className="relative overflow-x-clip px-5 pb-14 pt-6 sm:px-7 sm:py-20 md:px-10 md:py-28"
      aria-labelledby="workflows-title"
    >
      {/* Half-hemisphere rotating Uranus emerging from the left edge */}
      <HorizonPlanet planet="uranus" variant="edge-half" edge="left" topClass="top-4 sm:top-6" opacityClass="opacity-30 sm:opacity-65 lg:opacity-90" parallax={22} />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="max-w-4xl md:pl-[130px] lg:pl-[205px]">
          <SectionHeading
            as="h1"
            eyebrowNode={<ChapterEyebrow route="/workflows" planetOnly suffix="AI & Automation" />}
            title={
              <span id="workflows-title">
                Workflow <em className="italic text-platinum-muted">playground</em>
              </span>
            }
          />
          <p className="mt-2.5 line-clamp-2 max-w-xl text-sm leading-relaxed text-platinum-muted sm:mt-4 sm:line-clamp-none sm:text-base" data-animate>
            Three production automation architectures—simulate a run and inspect each payload.
          </p>
        </div>

        <div className="mt-5 border border-white/[0.09] bg-obsidian-2/90 sm:mt-14 lg:mt-16" data-animate>
          {/* Blueprint selector, merged metadata, & Run controls */}
          <div className="flex flex-col gap-3 border-b border-white/[0.08] py-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-4 sm:px-6 sm:py-3.5">
            <div className="flex flex-col gap-2 sm:flex-1 sm:min-w-0">
              <div className="flex items-center justify-between gap-3 px-4 font-mono text-[9.5px] uppercase tracking-[0.2em] text-platinum-dim sm:px-0">
                <span className="tabular-nums text-platinum-muted">03 Blueprints</span>
                <span className="tabular-nums text-platinum-muted">&lt;750ms pipelines</span>
              </div>

              <div className="relative">
                <div
                  className="no-scrollbar flex snap-x snap-mandatory items-center gap-2 overflow-x-auto px-4 pr-10 scroll-px-4 sm:px-0 sm:pr-0 sm:scroll-px-0"
                  role="tablist"
                  aria-label="Automation blueprints"
                >
                  {blueprints.map((item, idx) => (
                    <button
                      key={item.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      aria-selected={bpIdx === idx}
                      onClick={() => switchBlueprint(idx)}
                      className={`press min-h-[40px] shrink-0 snap-start whitespace-nowrap border px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors sm:min-h-[44px] sm:px-4 sm:tracking-[0.18em] ${
                        bpIdx === idx
                          ? 'border-violet-300/60 bg-white/[0.06] text-platinum'
                          : 'border-white/[0.1] text-platinum-muted hover:border-white/25 hover:text-platinum'
                      }`}
                    >
                      0{idx + 1} · {item.label}
                    </button>
                  ))}
                </div>
                <div
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#060609] to-transparent sm:hidden"
                  aria-hidden
                />
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-4 sm:shrink-0 sm:px-0">
              <button
                type="button"
                onClick={runSimulation}
                disabled={running}
                className="press inline-flex min-h-[44px] w-full items-center justify-center gap-2 bg-platinum px-4 py-2 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-obsidian transition-colors hover:bg-white disabled:opacity-60 sm:w-auto"
              >
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden />
                {running ? 'Running pipeline…' : completedCount === bp.steps.length ? 'Replay simulation' : 'Run simulation'}
              </button>
              {(completedCount > 0 || running) && (
                <button
                  type="button"
                  onClick={resetSimulation}
                  className="press inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border border-white/[0.12] px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-muted hover:border-white/30 hover:text-platinum"
                  aria-label="Reset workflow simulation"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                </button>
              )}
            </div>
          </div>

          {/* Blueprint context banner */}
          <div className="grid gap-3 border-b border-white/[0.07] bg-white/[0.015] px-4 py-3.5 sm:gap-4 sm:px-7 sm:py-5 md:grid-cols-12 md:items-center">
            <div className="md:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-violet-200/90">{bp.domain}</p>
                <span className="font-mono text-[10px] tabular-nums text-platinum-muted md:hidden">~{totalLatency} ms</span>
              </div>
              <h3 className="mt-1 font-display text-xl leading-snug text-platinum sm:mt-1.5 sm:text-3xl">{bp.headline}</h3>
              <p className="mt-1.5 line-clamp-2 max-w-2xl text-xs leading-relaxed text-platinum-muted sm:mt-2 sm:line-clamp-none sm:text-sm">
                {bp.impact}
              </p>
            </div>
            <div className="hidden flex-wrap items-center gap-6 md:col-span-4 md:flex md:justify-end">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-platinum-dim">Pipeline latency</p>
                <p className="mt-1 font-mono text-lg tabular-nums text-platinum">~{totalLatency} ms</p>
              </div>
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-platinum-dim">Execution state</p>
                <p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-violet-200">
                  {running ? 'Executing' : completedCount === bp.steps.length ? 'All stages verified' : 'Ready to simulate'}
                </p>
              </div>
            </div>
          </div>

          {/* 4-stage interactive pipeline */}
          <div className="grid gap-3 p-4 sm:gap-4 sm:p-7 md:grid-cols-4">
            {bp.steps.map((step, idx) => {
              const isSelected = selectedStep === idx;
              const isRunning = activeRunStep === idx;
              const isDone = idx < completedCount;

              return (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setSelectedStep(idx)}
                  aria-pressed={isSelected}
                  className={`group relative flex min-h-[146px] flex-col justify-between border p-4 text-left transition-colors duration-300 ${
                    isRunning
                      ? 'border-violet-300 bg-violet-400/[0.1]'
                      : isSelected
                        ? 'border-white/35 bg-white/[0.04]'
                        : 'border-white/[0.08] bg-obsidian/55 hover:border-white/20 hover:bg-white/[0.02]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.2em]">
                      <span className={isRunning || isDone ? 'text-violet-200' : 'text-platinum-dim'}>
                        0{idx + 1} · {step.phase}
                      </span>
                      <span className="tabular-nums text-platinum-dim">
                        {isDone ? (
                          <span className="inline-flex items-center gap-1 text-emerald-300">
                            <Check className="h-3 w-3" aria-hidden />
                            {step.latencyMs}ms
                          </span>
                        ) : isRunning ? (
                          <span className="text-violet-200">Running…</span>
                        ) : (
                          `${step.latencyMs}ms`
                        )}
                      </span>
                    </div>
                    <h4 className="mt-3 font-display text-xl leading-snug text-platinum">{step.title}</h4>
                    <p className="mt-2 text-xs leading-relaxed text-platinum-muted">{step.summary}</p>
                  </div>

                  {/* Stage progress bar */}
                  <div className="mt-4 h-px w-full overflow-hidden bg-white/[0.08]" aria-hidden>
                    <div
                      className="h-full bg-violet-300 transition-[width] duration-500 ease-expo"
                      style={{ width: isDone ? '100%' : isRunning ? '65%' : isSelected ? '28%' : '0%' }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected stage inspector: rationale + structured JSON payload */}
          <div className="grid gap-6 border-t border-white/[0.08] bg-obsidian/70 p-5 sm:p-7 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              <div>
                <p className="eyebrow flex items-center gap-2 text-violet-200">
                  <Cpu className="h-3.5 w-3.5" aria-hidden />
                  Stage 0{selectedStep + 1} · {inspected.phase}
                </p>
                <h4 className="mt-3 font-display text-2xl text-platinum">{inspected.title}</h4>
                <p className="mt-3 text-sm leading-relaxed text-platinum-muted">{inspected.summary}</p>

                <div className="mt-5 border-l-2 border-violet-300/60 pl-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">Production engineering note</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-platinum/90">{inspected.rationale}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.08] pt-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-platinum-dim">
                  Click any stage above to inspect
                </span>
                <button
                  type="button"
                  onClick={() => goSection('contact')}
                  className="link-grow inline-flex min-h-[44px] items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-platinum hover:text-white"
                >
                  Need a workflow like this?
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </button>
              </div>
            </div>

            <div className="border border-white/[0.08] bg-obsidian-2/80 lg:col-span-7">
              <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
                <span className="inline-flex items-center gap-2 text-platinum-muted">
                  <TerminalIcon className="h-3.5 w-3.5 text-violet-300" aria-hidden />
                  stage_payload.json
                </span>
                <span className="tabular-nums">{inspected.latencyMs} ms</span>
              </div>
              <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-platinum-muted sm:p-5">
                <code>{JSON.stringify(inspected.payload, null, 2)}</code>
              </pre>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
