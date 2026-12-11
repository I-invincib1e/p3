/**
 * Entry for the build-time docs bundler. Resolved with the project's `@/` alias by esbuild
 * inside the crawler plugin; every export here must be plain data (no React runtime needed
 * except for type imports, which are erased).
 */
import { labLibrary, labCategoryMeta, LAB_CATEGORY_ORDER } from '@/config/labLibrary';
import { designTokens, designSystemMeta, heliosSwatches, heliosTypeScale, heliosPrinciples } from '@/design-system/tokens';
import { defaultsOf } from '@/gfx/lab/types';
import { person, siteRoutes } from '@/config/site';
import { projects, kindLabels } from '@/config/projects';

const PREVIEW_ONLY_PARAM_KEYS = new Set(['heroOverlay', 'sectionOverlay']);

export type ParamDoc = {
  key: string;
  label: string;
  type: 'number' | 'options' | 'toggle';
  default: number;
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
  previewOnly?: boolean;
};

function documentLabItem(item: (typeof labLibrary)[number]) {
  const code = item.code(defaultsOf(item.params));
  const params: ParamDoc[] = item.params.map((p) => {
    const doc: ParamDoc = { key: p.key, label: p.label, type: (p as { toggle?: boolean }).toggle ? 'toggle' : (p as { options?: string[] }).options ? 'options' : 'number', default: p.value };
    if (!(p as { toggle?: boolean }).toggle && !(p as { options?: string[] }).options) {
      doc.min = p.min;
      doc.max = p.max;
      doc.step = p.step;
    }
    if ((p as { options?: string[] }).options) doc.options = [...((p as { options?: string[] }).options ?? [])];
    if (PREVIEW_ONLY_PARAM_KEYS.has(p.key)) doc.previewOnly = true;
    return doc;
  });
  const helperImports = code
    .split('\n')
    .filter((line) => /from '@\//.test(line))
    .map((line) => line.trim());
  const graphics = /from 'three'|from "three"/.test(code) ? 'three.js (WebGL)' : /webgl|WebGL/.test(code) ? 'WebGL' : 'DOM / CSS';
  return {
    id: item.id,
    name: item.name,
    category: item.category,
    tagline: item.tagline,
    description: item.description,
    useCases: item.useCases,
    tech: item.tech,
    keywords: item.keywords ?? [],
    graphics,
    requiresPortfolioHelpers: helperImports.length > 0,
    helperImports,
    params,
    code,
  };
}

const labItemsDoc = labLibrary.map(documentLabItem);

export const docsData = {
  productionUrl: 'https://shader-rich-ai-devel-xvov.bolt.host',
  person,
  siteRoutes,
  projects,
  kindLabels,
  labLibrary: labItemsDoc,
  labCategoryMeta,
  labCategoryOrder: LAB_CATEGORY_ORDER,
  designTokens,
  designSystemMeta,
  heliosSwatches,
  heliosTypeScale,
  heliosPrinciples,
  defaultsOf,
};
