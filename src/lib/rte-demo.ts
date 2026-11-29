// Drives the published editor on /kit/rte/: it types, formats, lists, builds a table, then rewinds and replays the
// history, using the editor's commands. The first tap or key press hands the editor to the visitor.
import { createEditor } from '@rathkit/rte-core/standard';
import { createStandardUi } from '@rathkit/rte-ui/standard';
import '@rathkit/rte-ui/base.css';
import '@rathkit/rte-themes/auto.css';
import { demoHtml } from '../data/demo';

type Mode = 'playing' | 'paused' | 'ready' | 'yours';
class Stopped extends Error {}

export function mountDemo(stage: HTMLElement): void {
  const frame = stage.querySelector<HTMLElement>('.frame')!;
  const status = stage.querySelector<HTMLElement>('.status')!;
  const controls = stage.querySelector<HTMLElement>('.controls')!;
  const toggle = stage.querySelector<HTMLButtonElement>('[data-act="toggle"]')!;
  const restart = stage.querySelector<HTMLButtonElement>('[data-act="restart"]')!;

  const root = document.createElement('div');
  const surface = document.createElement('div');
  surface.className = 'surface';
  surface.setAttribute('aria-label', 'RTE demo editor');
  root.append(surface);
  const editor = createEditor({ element: surface, html: demoHtml });
  const scheme = () => {
    const chosen = document.documentElement.dataset.theme;
    return chosen === 'light' || chosen === 'dark' ? chosen : undefined;
  };
  frame.replaceChildren(root);
  const ui = createStandardUi(editor, { root, style: { theme: 'auto', scheme: scheme() } });
  new MutationObserver(() => ui.setStyle({ theme: 'auto', scheme: scheme() }))
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  let mode: Mode = 'ready';
  let run = 0;
  let seen = false;
  new IntersectionObserver((entries) => { seen = !!entries.at(-1)?.isIntersecting; }, { threshold: 0.2 }).observe(frame);

  const show = (next: Mode, words: string) => {
    mode = next;
    stage.dataset.mode = next;
    status.textContent = words;
    toggle.hidden = next === 'yours';
    toggle.textContent = next === 'playing' ? 'Pause demo' : 'Play demo';
  };
  const glow = (item?: string) => {
    for (const lit of root.querySelectorAll('.demo-glow')) lit.classList.remove('demo-glow');
    const button = item ? root.querySelector<HTMLElement>(`[data-rte-item="${item}"]`) : null;
    if (!button) return;
    button.classList.add('demo-glow');
    // Bring the button into view inside the toolbar only; the page itself must not move.
    const bar = button.closest<HTMLElement>('[role="toolbar"]');
    if (bar) bar.scrollLeft += button.getBoundingClientRect().left - bar.getBoundingClientRect().left - bar.clientWidth / 2;
  };

  async function play(): Promise<void> {
    const mine = ++run;
    const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));
    // Waits, holding while paused or off screen. Throws once this run has been replaced.
    const wait = async (ms: number) => {
      await sleep(ms);
      while (mine === run && (mode === 'paused' || !seen)) await sleep(120);
      if (mine !== run) throw new Stopped();
    };
    const command = (name: string, arg?: unknown) => {
      editor.commands.run(name, arg);
      surface.scrollTop = surface.scrollHeight;
    };
    const type = async (words: string) => {
      for (const letter of words) { await wait(34); command('text.insert', letter); }
    };
    const enter = async () => {
      await wait(180);
      surface.dispatchEvent(new InputEvent('beforeinput', { inputType: 'insertParagraph', bubbles: true, cancelable: true }));
    };
    const step = async (words: string, item?: string) => {
      status.textContent = words;
      glow(item);
      await wait(520);
    };
    try {
      editor.setHtml('');
      await step('Heading', 'block');
      command('block.heading', 2);
      await type('Release notes');
      await enter();
      await step('Typing');
      await type('This build is ');
      await step('Bold', 'bold');
      command('format.bold');
      await type('ready to try');
      command('format.bold');
      glow();
      await type('. Read the guide');
      await step('Link', 'link');
      // The engine's selection is used because selecting through the page would take the visitor's focus.
      const caret = editor.selection.focus;
      editor.engine.setSelection({ anchor: { ...caret, offset: caret.offset - 'guide'.length }, focus: caret });
      await wait(500);
      command('link.set', { href: '/docs/rte/quick-start/' });
      await wait(400);
      editor.engine.setSelection({ anchor: caret, focus: caret });
      await enter();
      await step('Bulleted list', 'list-bulleted');
      command('list.bulleted');
      await type('Faster paste');
      await enter();
      await type('New table tools');
      await enter();
      await enter();
      await step('Table', 'table');
      command('table.insert', { rows: 2, cols: 2 });
      for (const [i, cell] of ['Chromium', 'run', 'Firefox', 'run'].entries()) {
        if (i) command('table.nextCell');
        await type(cell);
      }
      await wait(1400);
      await step('Undo', 'undo');
      let steps = 0;
      while (surface.querySelector('table') && editor.canUndo) { await wait(70); command('history.undo'); steps++; }
      await wait(800);
      await step('Redo', 'redo');
      while (steps-- > 0 && editor.canRedo) { await wait(50); command('history.redo'); }
      await step('Tap the text to take over');
      stage.dataset.rounds = String(Number(stage.dataset.rounds ?? 0) + 1);
      await wait(3500);
      void play();
    } catch (error) {
      if (!(error instanceof Stopped)) throw error;
    }
  }

  const takeOver = () => {
    if (mode === 'yours') return;
    run++;
    glow();
    show('yours', 'Your turn. Every tool in the toolbar works.');
  };
  // A click, not a touch, so that swiping past the editor on a phone leaves the demo running.
  for (const type of ['click', 'keydown', 'focusin']) frame.addEventListener(type, takeOver, true);
  toggle.addEventListener('click', () => {
    if (mode === 'playing') show('paused', 'Paused');
    else if (mode === 'paused') show('playing', 'Playing');
    else { show('playing', 'Playing'); void play(); }
  });
  restart.addEventListener('click', () => { show('playing', 'Playing'); void play(); });

  controls.hidden = false;
  if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    show('playing', 'Playing');
    void play();
  } else {
    show('ready', 'Tap the text to try it, or play the demo.');
  }
}
