// Starts every looping animation on the page, if the visitor welcomes motion. A stage is an element with
// data-motion holding the picture and a hidden button. Its markup is the finished picture, so without this
// script, or with reduced motion, nothing moves. The loop stops off screen, and a visitor's pause wins.
export function startMotion(): void {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  for (const stage of document.querySelectorAll<HTMLElement>('[data-motion]:not(.play)')) {
    const button = stage.querySelector('button');
    if (!button) continue;
    let stopped = false;
    let seen = true;
    const apply = () => stage.classList.toggle('paused', stopped || !seen);
    stage.classList.add('play');
    button.hidden = false;
    button.addEventListener('click', () => {
      stopped = !stopped;
      button.textContent = stopped ? 'Play animation' : 'Pause animation';
      apply();
    });
    new IntersectionObserver((entries) => {
      seen = !!entries.at(-1)?.isIntersecting;
      apply();
    }).observe(stage);
  }
}
