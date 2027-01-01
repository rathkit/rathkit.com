// The shape of a live example, and the names its versions of the code go by. Used when the site is built and in the page.
export type Values = Record<string, unknown>;
/** `demo` marks an option that changes the demo and not the code. */
export interface Option { name: string; label: string; demo?: boolean; values: { value: unknown; label: string }[] }
export interface Mounted { getHtml(): string; setScheme(scheme?: 'light' | 'dark'): void; destroy(): void }
export interface Example {
  id: string;
  title: string;
  options: Option[];
  html: string;
  markup: string;
  styles: string[];
  /** One plain sentence under the editor, for what the demo does differently from the code. */
  note?: string;
  /** Further files, each in a tab of its own after main.js and index.html. */
  files?: { name: string; lang: 'js' | 'ts' | 'css' | 'html' | 'json' | 'sh'; code: string }[];
  snippet(values: Values): string;
  mount(element: HTMLElement, values: Values, more?: { html?: string; scheme?: 'light' | 'dark' }): Promise<Mounted>;
}

/** Every choice of values, the defaults first. */
export const combinations = (options: Option[]): Values[] =>
  options.reduce<Values[]>((all, { name, values }) => all.flatMap((one) => values.map(({ value }) => ({ ...one, [name]: value }))), [{}]);

/** The places of the chosen values, such as "0-1-0". */
export const keyOf = (options: Option[], values: Values): string =>
  options.map(({ name, values: list }) => list.findIndex(({ value }) => value === values[name])).join('-');
