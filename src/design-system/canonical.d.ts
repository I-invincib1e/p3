export declare const CANONICAL_RGB_CHANNELS: {
  readonly obsidian: '6 6 9';
  readonly 'obsidian-2': '13 12 19';
  readonly 'obsidian-3': '22 20 32';
  readonly platinum: '240 236 230';
  readonly 'platinum-muted': '182 176 196';
  readonly 'platinum-dim': '127 120 144';
  readonly 'violet-50': '245 241 255';
  readonly 'violet-100': '232 224 255';
  readonly 'violet-200': '210 194 255';
  readonly 'violet-300': '185 157 255';
  readonly 'violet-400': '157 122 255';
  readonly 'violet-500': '134 92 255';
  readonly 'violet-600': '112 64 240';
  readonly 'violet-700': '88 46 196';
  readonly 'violet-800': '62 33 140';
  readonly 'violet-900': '36 20 82';
  readonly 'silver-glow': '216 212 240';
  readonly 'iris-cyan': '148 228 248';
  readonly 'iris-rose': '242 178 212';
  readonly 'iris-gold': '246 218 168';
  readonly 'success-300': '134 239 172';
  readonly 'success-500': '34 197 94';
  readonly 'warning-300': '253 211 120';
  readonly 'warning-500': '245 158 11';
  readonly 'error-300': '252 165 165';
  readonly 'error-500': '239 68 68';
  readonly line: '240 236 230';
};

export declare const CANONICAL_PLANETARY_ACCENTS: {
  readonly sol: '#e8b36d';
  readonly mercury: '#cfc9c0';
  readonly earth: '#8cbef2';
  readonly mars: '#d68262';
  readonly jupiter: '#d6b692';
  readonly saturn: '#decba3';
  readonly uranus: '#9bd5de';
  readonly neptune: '#8d9bf0';
};

export declare const CANONICAL_FONT_FAMILIES: {
  readonly display: readonly [string, ...string[]];
  readonly sans: readonly [string, ...string[]];
  readonly mono: readonly [string, ...string[]];
};

export declare const CANONICAL_MOTION: {
  readonly easeExpo: 'cubic-bezier(0.16, 1, 0.3, 1)';
  readonly easeSpring: 'cubic-bezier(0.34, 1.56, 0.64, 1)';
};

export declare const CANONICAL_LAYOUT: {
  readonly maxWidth: '1440px';
  readonly minTouchTargetPx: 44;
};

export declare function rgbChannelToHex(triplet: string): string;
