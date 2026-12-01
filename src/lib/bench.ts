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

export interface Summary {
  label: string;
  first: number;
  of: number;
  /** In the chart's order, best first. The ratio is the tool's figure divided by Pack's, as the chart shows it. */
  bars: { name: string; ratio: string }[];
}

/** The figures a chart states about itself. Any change of wording is an error, so nothing wrong is shown. */
export function chartSummary(svg: string, results: Results): Summary {
  const text = svg.match(/aria-label="([^"]+)"/)?.[1] ?? '';
  const parts = text.match(/^([^:]+): Pack first on (\d+) of (\d+) workloads\. (.+)\.$/);
  if (!parts) throw new Error(`cannot read the chart label "${text}"`);
  const [, label, first, of, list] = parts;
  const bars = list.split(/(?<=×), /).map((item) => {
    const bar = item.match(/^(.+) (\d+(?:\.\d+)?)×$/);
    if (!bar) throw new Error(`cannot read the chart label "${text}"`);
    return { name: bar[1], ratio: bar[2] };
  });
  const drawn = chartTools(svg, results).map((t) => t.name);
  if (bars.map((b) => b.name).join() !== drawn.join()) throw new Error(`the bars of "${label}" do not match its label`);
  return { label, first: Number(first), of: Number(of), bars };
}

/** One line under a tile: the tool next to Pack on average, or the one ahead of it. */
export function summaryNote({ bars }: Pick<Summary, 'bars'>, results: Results): string {
  const at = bars.findIndex((b) => b.name === 'Rathkit Pack');
  const other = bars[at === 0 ? 1 : 0];
  const word = Number(other.ratio) === 1 ? 'Even' : at === 0 ? 'Next' : 'Ahead';
  const key = Object.keys(toolNames).find((k) => toolNames[k] === other.name);
  if (at < 0 || !key) throw new Error(`no comparison can be named from "${other.name}"`);
  return `${word} on average: ${other.name} ${tool(key, results).version}, ${other.ratio}×`;
}
