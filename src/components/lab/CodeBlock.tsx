import { useMemo } from 'react';

type TokenKind = 'comment' | 'string' | 'keyword' | 'type' | 'attr' | 'number' | 'tag' | 'plain';

type Token = {
  kind: TokenKind;
  text: string;
};

const KEYWORDS = new Set([
  'import',
  'export',
  'from',
  'default',
  'const',
  'let',
  'var',
  'function',
  'return',
  'if',
  'else',
  'for',
  'of',
  'in',
  'type',
  'interface',
  'as',
  'new',
  'true',
  'false',
  'null',
  'undefined',
  'typeof',
  'void',
  'async',
  'await',
]);

const TOKEN_COLORS: Record<TokenKind, string> = {
  comment: 'italic text-[#756e8c]',
  string: 'text-[#a3dfbe]',
  keyword: 'text-[#e09eff]',
  type: 'text-[#8fd4f8]',
  tag: 'text-[#c3a6ff]',
  attr: 'text-[#d4c4ff]',
  number: 'text-[#f2c48d]',
  plain: 'text-[#eae5df]',
};

// Single-pass TypeScript / JSX tokenizer for clean, dependency-free syntax coloring
const TOKEN_REGEX =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\[\s\S]|[^`\\])*`|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|<\/?[A-Za-z][A-Za-z0-9]*|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*(?=\s*=)|\b[A-Z][A-Za-z0-9_]*\b|\b[a-z_][A-Za-z0-9_]*\b)/g;

function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];
  let lastIndex = 0;

  for (const match of line.matchAll(TOKEN_REGEX)) {
    const idx = match.index ?? 0;
    if (idx > lastIndex) {
      tokens.push({ kind: 'plain', text: line.slice(lastIndex, idx) });
    }
    const text = match[0];
    let kind: TokenKind = 'plain';

    if (text.startsWith('//') || text.startsWith('/*')) {
      kind = 'comment';
    } else if (text.startsWith("'") || text.startsWith('"') || text.startsWith('`')) {
      kind = 'string';
    } else if (text.startsWith('<')) {
      kind = 'tag';
    } else if (/^\d/.test(text)) {
      kind = 'number';
    } else if (KEYWORDS.has(text)) {
      kind = 'keyword';
    } else if (/^[A-Z]/.test(text)) {
      kind = 'type';
    } else {
      const nextChar = line.slice(idx + text.length).trimStart()[0];
      if (nextChar === '=') kind = 'attr';
    }

    tokens.push({ kind, text });
    lastIndex = idx + text.length;
  }

  if (lastIndex < line.length) {
    tokens.push({ kind: 'plain', text: line.slice(lastIndex) });
  }

  return tokens;
}

export function CodeBlock({
  code,
  filename,
  language = 'TSX · Tailwind',
}: {
  code: string;
  filename: string;
  language?: string;
}) {
  const lines = useMemo(() => code.split('\n').map((raw) => tokenizeLine(raw)), [code]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#07070c]">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-white/[0.07] bg-obsidian-2/50 px-5 font-mono text-[10px] uppercase tracking-[0.2em] text-platinum-dim">
        <span className="text-platinum-muted">{filename}</span>
        <span className="tabular-nums">
          {lines.length} lines · {language}
        </span>
      </div>

      <div className="flex-1 overflow-auto p-4 sm:p-5">
        <pre className="font-mono text-[12.5px] leading-[1.7] tracking-[0.005em]">
          <code>
            {lines.map((tokens, lineIdx) => (
              <div key={lineIdx} className="group flex rounded-sm px-1.5 transition-colors hover:bg-white/[0.03]">
                <span className="mr-5 w-8 shrink-0 select-none text-right tabular-nums text-[#534e66] group-hover:text-[#867fa0]">
                  {lineIdx + 1}
                </span>
                <span className="whitespace-pre">
                  {tokens.length === 0 ? (
                    ' '
                  ) : (
                    tokens.map((tok, tIdx) => (
                      <span key={tIdx} className={TOKEN_COLORS[tok.kind]}>
                        {tok.text}
                      </span>
                    ))
                  )}
                </span>
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
