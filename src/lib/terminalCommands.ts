import { contact, education, experience, interests, navLinks, person } from '@/config/site';
import { projects, kindLabels } from '@/config/projects';
import { arsenal, groupMeta } from '@/config/arsenal';
import { achievementList, hasDiscoveries, type AchievementId } from '@/lib/achievements';
import { experiments } from '@/gfx/lab/experiments';
import type { QualityMode } from '@/lib/quality';
import { isReal } from '@/components/ui/Txt';
import { perfStore } from '@/lib/perf';
import { formatTerminalPerfSummary, parseDebugPerfCommand } from '@/lib/perfObservatory';

export type Tone = 'muted' | 'accent' | 'ok' | 'warn' | 'err' | 'plain';
export type Line = { text: string; tone?: Tone };

export type TermCtx = {
  navigate: (to: string) => void;
  goSection: (id: string) => void;
  setQuality: (m: QualityMode) => void;
  qualityInfo: () => string;
  renderer: () => string;
  fps: () => number;
  reboot: () => void;
  sound: (on: boolean) => void;
  unlock: (id: AchievementId) => void;
  unlocked: () => Set<AchievementId>;
  toggleOverdrive: () => boolean;
  setObservatoryOpen: (open: boolean | 'toggle') => boolean;
  close: () => void;
  copy: (text: string) => void;
};

const L = (text: string, tone: Tone = 'plain'): Line => ({ text, tone });

const help: Line[] = [
  L('Available commands', 'accent'),
  L('  help                 this list'),
  L('  about | whoami       Rushikesh Pawar (Invi)'),
  L('  experience           professional timeline'),
  L('  skills               technical areas of experience & interest'),
  L('  projects             all five featured builds'),
  L('  open <project>       open a project page (vent, nox, codesaathi…)'),
  L('  contact | github     availability, GitHub, and note composer'),
  L('  goto <section>       jump to a section'),
  L('  lab [experiment]     list or launch a laboratory experiment'),
  L('  quality [mode]       auto | low | medium | high'),
  L('  sound [on|off]       ambient sound'),
  L('  stats                live telemetry summary'),
  L('  debug perf [on|off]  toggle Helios Observatory overlay (or `snapshot`)'),
  L('  reboot               replay the opening sequence'),
  L('  ls | cat <file>      poke around'),
  L('  clear | exit'),
  L('Not everything is listed.', 'muted'),
];

const secretLines = (got: Set<AchievementId>): Line[] => {
  if (!hasDiscoveries(got)) return [L('ls: /classified: Permission denied. For now.', 'err')];
  const found = achievementList.filter((a) => got.has(a.id));
  return [
    L(`${found.length} / ${achievementList.length} fragments recovered`, 'accent'),
    ...found.map((a) => L(`  ${a.log}`, 'muted')),
  ];
};

const jokes = [
  'An AI walks into a bar. It predicts the punchline and leaves before the joke ends.',
  'HAL 9000 was right about one thing: opening the pod bay doors is rarely the bug.',
  'My watch has 300 parts and loses 2 seconds a day. My code has 300 lines and loses 2 days a second.',
  'Respawning is just version control for people.',
  'Skynet never shipped because it kept refactoring itself.',
  'A tourbillon exists to cancel out gravity. Coffee exists to cancel out Mondays.',
  'It\'s not a bug. It\'s an undocumented side quest.',
  'The cake is a lie, but the shaders are real.',
];

const files: Record<string, Line[]> = {
  'about.txt': [L(person.bio.join(' '))],
  'interests.md': interests.map((i) => L(`- ${i.name}: ${i.note}`)),
  'todo.txt': [L('1. Finish MCA at Dr. Babasaheb Ambedkar Marathwada University'), L('2. Push Nox & AI agent experiments further'), L('3. Ship useful software & automations'), L('4. Sleep (deprecated)', 'muted')],
  'readme.txt': [L('There is a door marked /classified. It only opens once you have been somewhere you weren\'t told to go.', 'muted')],
  'lab_notes.txt': [
    L('- Particles feel the cursor, not each other. Real n-body would melt your laptop.'),
    L('- The black hole bends light with a thin-lens formula. Einstein would want a word.'),
    L('- The fractal runs out of decimals around 4000x. Below that: pixels all the way down.'),
    L('- Mass at maximum does something. So does diving all the way. So does planting life.', 'muted'),
  ],
};

export const commandNames = [
  'help', 'about', 'whoami', 'experience', 'skills', 'projects', 'open', 'contact', 'github', 'email', 'goto', 'quality',
  'sound', 'stats', 'debug', 'reboot', 'secrets', 'ls', 'cat', 'clear', 'exit', 'date', 'echo', 'joke', 'lab', 'invi',
];

const argSources: Record<string, () => string[]> = {
  open: () => projects.map((p) => p.slug),
  lab: () => experiments.map((e) => e.id),
  goto: () => ['hero', ...navLinks.map((n) => n.id)],
  cd: () => ['hero', ...navLinks.map((n) => n.id)],
  cat: () => Object.keys(files),
  quality: () => ['auto', 'low', 'medium', 'high'],
  sound: () => ['on', 'off'],
  debug: () => ['perf', 'perf on', 'perf off', 'perf snapshot'],
};

export function completeTerminalInput(raw: string): { replacement?: string; candidates: string[] } {
  const trimmedStart = raw.trimStart();
  const hasSpace = /\s/.test(trimmedStart);
  if (!hasSpace) {
    const q = trimmedStart.toLowerCase();
    const matches = commandNames.filter((c) => c.startsWith(q));
    return matches.length === 1 ? { replacement: `${matches[0]} `, candidates: matches } : { candidates: matches };
  }
  const spaceIdx = trimmedStart.search(/\s/);
  const cmd = trimmedStart.slice(0, spaceIdx).toLowerCase();
  const rest = trimmedStart.slice(spaceIdx).trimStart();
  const source = argSources[cmd];
  if (!source) return { candidates: [] };
  const q = rest.toLowerCase();
  const matches = source().filter((item) => item.toLowerCase().startsWith(q));
  return matches.length === 1 ? { replacement: `${cmd} ${matches[0]}`, candidates: matches } : { candidates: matches };
}

export function runCommand(raw: string, ctx: TermCtx): Line[] | 'clear' {
  const input = raw.trim();
  if (!input) return [];
  const [cmd, ...args] = input.split(/\s+/);
  const arg = args.join(' ').toLowerCase();

  switch (cmd.toLowerCase()) {
    case 'help':
    case '?':
      return help;
    case 'about':
    case 'whoami':
      return [
        L(`${person.name}  (alias: ${person.alias})`, 'accent'),
        L(person.title.join(' · ')),
        L(`${person.location} · ${person.availability}`, 'muted'),
        ...person.bio.map((b) => L(b)),
        ...education.map((e) =>
          L(`• ${e.degree} — ${e.status}${e.place ? ` (${e.place})` : ''}${e.highlight ? ` · ${e.highlight}` : ''}`, 'muted'),
        ),
      ];
    case 'experience':
    case 'exp':
      return [
        L('Professional experience', 'accent'),
        ...experience.flatMap((e) => [
          L(`${e.index}  ${e.role} — ${e.organization} (${e.period})`),
          L(`    ${e.summary}`, 'muted'),
        ]),
      ];
    case 'skills':
    case 'areas':
      return [
        L('Technical areas of experience & interest (not proficiency claims)', 'muted'),
        ...(Object.keys(groupMeta) as (keyof typeof groupMeta)[]).flatMap((g) => [
          L(groupMeta[g].label, 'accent'),
          L('  ' + arsenal.filter((n) => n.group === g && !n.placeholder).map((n) => n.label).join('  ·  ')),
        ]),
      ];
    case 'projects':
      return [
        ...projects.map((p) => L(`${p.index}  ${p.slug.padEnd(18)} ${kindLabels[p.kind].label}`)),
        L('Type `open <slug>` to dive in.', 'muted'),
      ];
    case 'open': {
      const p = projects.find((x) => x.slug === arg || x.name.toLowerCase() === arg);
      if (!p) return [L(`No project named "${arg || '?'}". Try \`projects\`.`, 'err')];
      ctx.navigate(`/projects/${p.slug}`);
      ctx.close();
      return [L(`Opening ${p.name}…`, 'ok')];
    }
    case 'contact':
    case 'social':
    case 'github':
    case 'repos': {
      const hasEmail = isReal(contact.email);
      const out: Line[] = [L(`status    ${person.availability}`, 'accent')];
      if (hasEmail) out.push(L(`email     ${contact.email}`));
      for (const s of contact.socials) {
        if (isReal(s.url)) out.push(L(`${s.label.padEnd(10)}${s.url} (${s.handle})`));
      }
      out.push(L('Public repos: Advanced-terminal-chatbot · Bagent · Go-Pro', 'muted'));
      out.push(
        L(
          hasEmail
            ? 'Type `email` to copy the address.'
            : 'Run `goto contact` to compose a note or visit GitHub directly.',
          'muted',
        ),
      );
      return out;
    }
    case 'email':
      if (!isReal(contact.email)) {
        ctx.goSection('contact');
        ctx.close();
        return [L('Direct email is not published yet. Opening the contact note composer…', 'accent')];
      }
      ctx.copy(contact.email);
      return [L(`Copied ${contact.email} to clipboard.`, 'ok')];
    case 'goto':
    case 'cd': {
      const target = ['hero', 'home', '~', '/'].includes(arg) ? 'hero' : navLinks.find((n) => n.id === arg || n.label.toLowerCase() === arg)?.id;
      if (!target) return [L(`Unknown section. Options: hero, ${navLinks.map((n) => n.id).join(', ')}`, 'err')];
      ctx.goSection(target);
      ctx.close();
      return [L(`Warping to ${target}…`, 'ok')];
    }
    case 'lab': {
      if (!arg) {
        ctx.navigate('/lab');
        ctx.close();
        return [L('Opening my LAB overview…', 'ok')];
      }
      const match = experiments.find((e, n) => e.id === arg || e.name.toLowerCase() === arg || String(n + 1) === arg || e.name.toLowerCase().startsWith(arg));
      if (!match) return [L(`No experiment called "${arg}". Try \`lab\` to browse the full library.`, 'err')];
      ctx.navigate(`/lab/interfaces?item=${match.id}`);
      ctx.close();
      return [L(`Loading ${match.name} inside /lab…`, 'ok')];
    }
    case 'quality': {
      if (!arg) return [L(ctx.qualityInfo())];
      if (!['auto', 'low', 'medium', 'high'].includes(arg)) return [L('Usage: quality auto|low|medium|high', 'err')];
      ctx.setQuality(arg as QualityMode);
      return [L(`Graphics set to ${arg}.`, 'ok')];
    }
    case 'sound':
      if (arg !== 'on' && arg !== 'off') return [L('Usage: sound on|off', 'err')];
      ctx.sound(arg === 'on');
      return [L(arg === 'on' ? 'Ambient hum engaged. Headphones recommended.' : 'Silence restored.', 'ok')];
    case 'secrets':
    case 'achievements':
      return secretLines(ctx.unlocked());
    case 'ls':
      if (arg.replace(/\/$/, '') === '/classified' || arg.replace(/\/$/, '') === 'classified') return secretLines(ctx.unlocked());
      return [L(Object.keys(files).join('    ') + '    projects/' + (hasDiscoveries(ctx.unlocked()) ? '    classified/' : ''))];
    case 'cat': {
      if (arg === 'projects/' || arg === 'projects') return [L('cat: projects/: Is a directory. Very much a directory.', 'err')];
      if (arg.includes('classified')) return [L('cat: classified: Is a directory. Try `ls /classified`.', 'err')];
      return files[arg] ?? [L(`cat: ${arg || '?'}: No such file`, 'err')];
    }
    case 'stats':
    case 'fps':
    case 'renderer':
    case 'gpu': {
      const snap = perfStore.getSnapshot();
      const lines = formatTerminalPerfSummary(snap).map((text) => L(text));
      lines.push(L('Run `debug perf` to toggle the live Helios Observatory overlay.', 'muted'));
      return lines;
    }
    case 'debug': {
      const action = parseDebugPerfCommand(args);
      if (action.kind === 'usage') {
        return [
          L('Usage: debug perf [on|off|toggle|snapshot]', 'warn'),
          L('  debug perf           toggle the Helios Observatory overlay', 'muted'),
          L('  debug perf snapshot  print measured/derived/unavailable metrics inline', 'muted'),
        ];
      }
      if (action.kind === 'snapshot') {
        return [
          L('Helios Observatory · Instant Snapshot', 'accent'),
          ...formatTerminalPerfSummary(perfStore.getSnapshot()).map((text) => L(text)),
        ];
      }
      const next = ctx.setObservatoryOpen(
        action.kind === 'toggle' ? 'toggle' : action.kind === 'open',
      );
      return [
        L(
          next
            ? 'Helios Observatory mounted (sampling at 350ms). Run `debug perf off` to unmount.'
            : 'Helios Observatory unmounted (0 DOM nodes, 0 telemetry listeners).',
          next ? 'ok' : 'muted',
        ),
      ];
    }
    case 'reboot':
    case 'restart':
      ctx.reboot();
      return [L('Unmounting reality ........ ok', 'muted'), L('Rebooting. Try to act surprised.', 'accent')];
    case 'joke':
      return [L(jokes[Math.floor(Math.random() * jokes.length)], 'accent')];
    case 'skynet':
      return [L('Skynet is not available in your region. Or any region. Yet.', 'warn')];
    case 'hal':
    case 'open-the-pod-bay-doors':
      return [L(`I'm sorry, Dave. I'm afraid I can't do that.`, 'err')];
    case 'respawn':
      return [L('Checkpoint loaded. You lost nothing but dignity.', 'ok')];
    case 'time':
    case 'watch':
      return [L(new Date().toLocaleTimeString(), 'accent'), L('Accurate to within a few seconds a day, much like its owner.', 'muted')];
    case 'date':
      return [L(new Date().toString())];
    case 'echo':
      return [L(args.join(' '))];
    case 'clear':
      return 'clear';
    case 'exit':
    case 'quit':
      ctx.close();
      return [];
    case 'sudo':
      ctx.unlock('sudo');
      return [L(`${person.alias.toLowerCase()} is not in the sudoers file. This incident will be reported.`, 'err')];
    case 'invi':
    case 'alias':
      return [
        L(`${person.alias} — builder handle of ${person.name}.`, 'accent'),
        L('GitHub: https://github.com/I-invincib1e', 'muted'),
      ];
    case 'rm':
      return arg.includes('-rf') ? [L('Nice try. This portfolio has backups of its backups.', 'warn')] : [L('rm: permission denied (emotionally)', 'err')];
    case 'hire':
      ctx.goSection('contact');
      ctx.close();
      return [L('Open to job opportunities and freelance projects. Routing you to contact…', 'ok')];
    case 'nox':
      ctx.navigate('/projects/nox');
      ctx.close();
      return [L('Opening Nox — Telegram userbot & automation relay…', 'ok')];
    case 'cortana':
      return [L('CORTANA: "I am still a concept. But concepts are just software that hasn\'t compiled yet."', 'accent'), L('(Proposed project. No relation to any other assistant sharing the name.)', 'muted')];
    case 'coffee':
      return [L('Brewing… ☐☐☐☐☐ 0%', 'muted'), L('Error 418: I\'m a teapot.', 'warn')];
    case 'vim':
      return [L('You are now trapped in vim. Type `:q!` … just kidding, this is a portfolio.', 'warn')];
    case ':q!':
    case ':q':
      return [L('Freedom.', 'ok')];
    case 'git':
      return arg.startsWith('blame') ? [L('It was me. It is always me.', 'warn')] : [L('fatal: not a git repository (or any of the parent directories): .imagination')];
    case '42':
      return [L('Correct. Now what was the question?', 'accent')];
    case 'matrix':
    case 'overdrive': {
      const on = ctx.toggleOverdrive();
      return [L(on ? 'Iridescent overdrive: ENGAGED' : 'Overdrive disengaged. Reality stabilised.', on ? 'accent' : 'muted')];
    }
    case 'ping':
      return [L('pong — latency: 0ms (we are the same machine now)', 'ok')];
    case 'hello':
    case 'hi':
      return [L(`Hello, human. I'm ${person.alias}'s terminal. Type \`help\`.`, 'accent')];
    default:
      return [L(`command not found: ${cmd}. Type \`help\`.`, 'err')];
  }
}
