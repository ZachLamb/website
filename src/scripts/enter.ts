/** The words of each section enter once, as they come into the window. Without this script they are simply there. */
const words = document.querySelectorAll<HTMLElement>(
  '[data-scene] h2, .words > :not(h2, ol, .patch), .role > :not(.shade), .patch:not(.title-card) > :not(h2, .shade)',
);

const observer = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      (target as HTMLElement).dataset.enter = 'now';
      observer.unobserve(target);
    }
  },
  { rootMargin: '0px 0px -10% 0px' },
);

for (const element of words) {
  // What can already be seen stays, or it would blink. So does what was scrolled past.
  if (element.getBoundingClientRect().top < innerHeight) continue;
  element.dataset.enter = 'waiting';
  observer.observe(element);
}

/** The opening has the name already, so the header's waits until that one has gone under it. */
const headerName = document.querySelector('[data-name]')!;
new IntersectionObserver(
  (entries) => headerName.toggleAttribute('data-shown', !entries.at(-1)!.isIntersecting),
  { rootMargin: '-64px 0px 0px' },
).observe(document.querySelector('.title-card')!);
