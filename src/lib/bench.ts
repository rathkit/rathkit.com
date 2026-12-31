// Reads Pack's published benchmark results. The charts are drawn from the same file by pack-bench's
// tools/charts.mjs and are never edited here.

export interface Results {
  pack: { version: string };
  tools?: Record<string, string>;
}

/** The names the charts use, and the key of each in the results file's tool list. */
export const toolNames: Record<string, string> = {
  bun: 'Bun',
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

/** Figures are shown only for the Pack version that is published now, or for one fix release that was not measured again and is named with what it changes. */
export const showFigures = (results: Results, published: string, alsoFor?: { version: string }): boolean =>
  measured(results) === published || alsoFor?.version === published;

const exact = (full: string) => full.split(' ')[0];

/** A tool's name and exact version, from its key in the results file. */
export function tool(key: string, results: Results): { name: string; version: string } {
  const name = toolNames[key];
  const full = results.tools?.[key];
  if (!name || !full) throw new Error(`the results file has no version for "${key}"`);
  return { name, version: exact(full) };
}

export interface Summary {
  label: string;
  first: number;
  of: number;
  /** In the chart's order, best first. The ratio is the tool's figure divided by Pack's, as the chart shows it. */
  bars: { name: string; ratio: string }[];
}

/** The figures pack-bench's tools/charts.mjs writes beside the charts, from the same numbers it draws. */
export interface ChartData {
  source: string;
  pack: string;
  charts: {
    id: string;
    title: string;
    first: number;
    of: number;
    bars: { tool: string; label: string; version: string; shown: string }[];
  }[];
}

/** A chart's counts, bars and tool versions, read from the data file and checked against the results. */
export function chartFigures(
  data: ChartData,
  id: string,
  results: Results,
): Summary & { tools: { name: string; version: string }[] } {
  if (data.pack !== measured(results)) throw new Error(`the chart data is for Pack ${data.pack}, the results for ${measured(results)}`);
  const chart = data.charts.find((c) => c.id === id);
  if (!chart) throw new Error(`no chart data for "${id}"`);
  const tools = chart.bars.map((b) => {
    const expected = b.tool === 'rathkit' ? { name: 'Rathkit Pack', version: measured(results) } : tool(b.tool, results);
    if (b.label !== expected.name || b.version !== expected.version) {
      throw new Error(`"${id}" names ${b.label} ${b.version}, the results file ${expected.name} ${expected.version} (version or name differs)`);
    }
    return expected;
  });
  const bars = chart.bars.map((b) => {
    const ratio = b.shown.match(/^(\d+(?:\.\d+)?)×$/)?.[1];
    if (!ratio) throw new Error(`cannot read the figure "${b.shown}" on "${id}"`);
    return { name: b.label, ratio };
  });
  return { label: chart.title, first: chart.first, of: chart.of, bars, tools };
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
