import type { Params } from '@/gfx/lab/types';
import type { LabBackdropId } from '@/config/lab/types';

export type LabPreset = {
  id: string;
  name: string;
  values: Params;
  createdAt: number;
};

const FAV_KEY = 'invi_lab_favorites_v1';
const PRESETS_KEY = 'invi_lab_presets_v1';
const BACKDROP_KEY = 'invi_lab_backdrop_v1';

const DEFAULT_FAVORITES = ['solar-saturn', 'solar-sun', 'liquid', 'tilt-holo-card'];
const VALID_BACKDROPS = new Set<LabBackdropId>(['obsidian', 'blueprint', 'starfield', 'slate']);

export function loadFavorites(): string[] {
  try {
    const raw = window.localStorage.getItem(FAV_KEY);
    if (raw === null) return DEFAULT_FAVORITES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return DEFAULT_FAVORITES;
  }
}

export function saveFavorites(ids: string[]) {
  try {
    window.localStorage.setItem(FAV_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export function loadPresets(): Record<string, LabPreset[]> {
  try {
    const raw = window.localStorage.getItem(PRESETS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, LabPreset[]>) : {};
  } catch {
    return {};
  }
}

export function savePresets(presets: Record<string, LabPreset[]>) {
  try {
    window.localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
  } catch {
    // Ignore storage failures
  }
}

export function loadBackdrop(): LabBackdropId {
  try {
    const raw = window.localStorage.getItem(BACKDROP_KEY) as LabBackdropId | null;
    return raw && VALID_BACKDROPS.has(raw) ? raw : 'obsidian';
  } catch {
    return 'obsidian';
  }
}

export function saveBackdrop(backdrop: LabBackdropId) {
  try {
    window.localStorage.setItem(BACKDROP_KEY, backdrop);
  } catch {
    // Ignore storage failures
  }
}
