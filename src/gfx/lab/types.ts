import type { ComponentType, MutableRefObject } from 'react';

export type ParamDef = {
  key: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  fmt?: (v: number) => string;
  options?: string[];
  toggle?: boolean;
};

export type Params = Record<string, number>;

export type LabPointer = { x: number; y: number; inside: boolean; down: boolean };

export type ExperimentProps = {
  params: MutableRefObject<Params>;
  pointer: MutableRefObject<LabPointer>;
  running: boolean;
  resetSignal: number;
  captureRef: MutableRefObject<(() => string | null) | null>;
  onStatus: (s: 'ready' | 'failed') => void;
  onMilestone?: (id: 'singularity' | 'abyss' | 'genesis') => void;
};

export type ExperimentKind = 'simulation' | 'math' | 'physics' | 'art';

export const kindLabel: Record<ExperimentKind, string> = {
  simulation: 'Real simulation',
  math: 'Exact mathematics',
  physics: 'Physically inspired',
  art: 'Artistic approximation',
};

export type Experiment = {
  id: string;
  name: string;
  tagline: string;
  kind: ExperimentKind;
  hint: string;
  cursor: string;
  how: string[];
  honesty: string;
  params: ParamDef[];
  fallback: string;
  Component: ComponentType<ExperimentProps>;
  fx?: (p: Params) => { distortion: number; hue: number; speed: number; density: number };
};

export const defaultsOf = (defs: ParamDef[]): Params => Object.fromEntries(defs.map((d) => [d.key, d.value]));
