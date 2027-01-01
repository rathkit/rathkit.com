// Runs a live example: mounts the published editor, and on a changed option shows the matching code and builds the editor
// again with what the reader has typed so far.
// Every sheet an example names. A theme's rules apply only inside an editor that asks for that theme. Density comes last.
import '../styles/live-example-layers.css';
import '@rathkit/rte-ui/base.css';
import '@rathkit/rte-themes/auto.css';
import '@rathkit/rte-themes/light.css';
import '@rathkit/rte-themes/dark.css';
import '@rathkit/rte-themes/density.css';
import { keyOf, type Example, type Mounted, type Values } from './live-example';

const files = import.meta.glob<Example>('../examples/**/*.js');

export async function run(stage: HTMLElement): Promise<void> {
  const example = await files[`../examples/${stage.dataset.live}.js`]!();
  const form = stage.querySelector<HTMLFormElement>('.options')!;
  const frame = stage.querySelector<HTMLElement>('.frame')!;
  const said = stage.querySelector<HTMLElement>('.said')!;
  const scheme = () => {
    const chosen = document.documentElement.dataset.theme;
    return chosen === 'light' || chosen === 'dark' ? chosen : undefined;
  };
  const chosen = (): Values => Object.fromEntries(example.options.map(({ name, values }) =>
    [name, values[Number(form.querySelector<HTMLInputElement>(`[data-option="${name}"]:checked`)!.value)]!.value]));

  let editor: Mounted | undefined;
  let busy = false;
  let again = false;
  async function build(): Promise<void> {
    // One build at a time: a choice made during a build starts one more after it.
    if (busy) { again = true; return; }
    busy = true;
    try {
      do {
        again = false;
        // The tallest version so far keeps its room, so the code below stays where it is.
        frame.style.minHeight = `${frame.offsetHeight}px`;
        const html = editor?.getHtml();
        editor?.destroy();
        editor = undefined;
        editor = await example.mount(frame, chosen(), { html: html ?? example.html, scheme: scheme() });
      } while (again);
    } finally {
      busy = false;
    }
  }

  await build();
  form.hidden = false;
  stage.dataset.ready = '';
  form.addEventListener('change', () => {
    const key = keyOf(example.options, chosen());
    for (const block of stage.querySelectorAll<HTMLElement>('[data-version]')) block.hidden = block.dataset.version !== key;
    void build().then(() => { said.textContent = 'The editor and the code are updated.'; });
    said.textContent = '';
  });
  new MutationObserver(() => editor?.setScheme(scheme()))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}
