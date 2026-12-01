// Reads Pack's published benchmark results. The charts are drawn from the same file by pack-bench's
// tools/charts.mjs and are never edited here.

export interface Results {
  pack: { version: string };
  tools?: Record<string, string>;
}

/** The names the charts use, and the key of each in the results file's tool list. */
export const toolNames: Record<string, string> = {
  esbuild: 'esbuild',
  rolldown: 'rolldown',
  rspack: 'rspack',
  vite: 'Vite',
  webpack: 'webpack',
  rollup: 'Rollup',
  parcel2: 'Parcel 2',
  parcel3: 'Parcel 3',
};

/** The Pack version the results measured. */
export const measured = (results: Results): string => results.pack.version.replace(/^rkp /, '');

/** Figures are shown only for the Pack version that is published now. */
export const showFigures = (results: Results, published: string): boolean => measured(results) === published;

const exact = (full: string) => full.split(' ')[0];

/** A tool's name and exact version, from its key in the results file. */
export function tool(key: string, results: Results): { name: string; version: string } {
  const name = toolNames[key];
  const full = results.tools?.[key];
  if (!name || !full) throw new Error(`the results file has no version for "${key}"`);
  return { name, version: exact(full) };
}

/** Every tool a chart draws a bar for, in the chart's order, each with its version. */
export function chartTools(svg: string, results: Results): { name: string; version: string }[] {
  return [...svg.matchAll(/<title>([^:<]+):/g)].map(([, name]) => {
    if (name === 'Rathkit Pack') return { name, version: measured(results) };
    const key = Object.keys(toolNames).find((k) => toolNames[k] === name);
    if (!key) throw new Error(`no version is known for "${name}" on a chart`);
    return tool(key, results);
  });
}
