/** The index of the section the reader is in: the last heading that has reached `offset` pixels from the top, or -1 before the first. */
export function activeSection(tops: readonly number[], offset: number): number {
  let active = -1;
  for (const [index, top] of tops.entries()) {
    if (top <= offset) active = index;
  }
  return active;
}

/** How far through the article the reader is, from 0 to 1: the top of the article at 0, its end reaching the bottom of the window at 1. */
export function readingFraction(articleTop: number, articleHeight: number, windowHeight: number): number {
  const scrollable = articleHeight - windowHeight;
  if (scrollable <= 0) return 0;
  return Math.min(1, Math.max(0, -articleTop / scrollable));
}

// Headings sit this far below the top of the window when a contents link scrolls to them, so the one at this line is "current".
const LINE = 120;

/** Fills the progress bar as the reader scrolls and marks the contents link of the section they are in. */
export function initReadingProgress(): void {
  const bar = document.querySelector<HTMLElement>('[data-progress]');
  const article = document.querySelector<HTMLElement>('.sheet');
  if (!bar || !article) return;
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.toc a[href^="#"]')];
  const headings = links.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))));
  bar.hidden = false;

  let frame = 0;
  const update = () => {
    frame = 0;
    const rect = article.getBoundingClientRect();
    bar.style.transform = `scaleX(${readingFraction(rect.top, rect.height, window.innerHeight)})`;
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    const tops = headings.map((heading) => heading?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY);
    // At the very bottom the last section is current even when it is too short to reach the line.
    const active = atEnd && links.length > 0 ? links.length - 1 : activeSection(tops, LINE);
    for (const [index, link] of links.entries()) {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  };
  const schedule = () => {
    if (frame === 0) frame = requestAnimationFrame(update);
  };
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  update();
}
