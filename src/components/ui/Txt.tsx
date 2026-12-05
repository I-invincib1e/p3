export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());

export const hasPlaceholder = (s: string) => /\[[^\]]+\]/.test(s);

export const isReal = (s: string) => s.trim() !== '' && !hasPlaceholder(s);
