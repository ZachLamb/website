/**
 * The painted portrait. Big blocks halve in size as it comes into view. From there it sharpens into the photo:
 * while its box is pointed at, or on touch screens while it is near the middle of the window, or when tapped.
 */
const canvas = document.querySelector<HTMLCanvasElement>('[data-portrait]')!;
const frame = canvas.parentElement!;
const box = frame.closest<HTMLElement>('.plate')!;
const painted = frame.querySelector('img')!;
const photo = new Image();
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const shown = canvas.getContext('2d')!;
const small = document.createElement('canvas').getContext('2d')!;

/** How many pixels wide the picture looks, from big blocks to the whole photo. */
const SIZES = [4, 8, 16, 32, 64, 128, 256, canvas.width];
const PAINTED = 64;
let across = canvas.width;
let run = 0;
let real = false;

function draw(picture: HTMLImageElement): void {
  small.canvas.width = across;
  small.canvas.height = (across * canvas.height) / canvas.width;
  small.imageSmoothingQuality = 'high';
  small.drawImage(picture, 0, 0, small.canvas.width, small.canvas.height);
  shown.imageSmoothingEnabled = false;
  shown.drawImage(small.canvas, 0, 0, canvas.width, canvas.height);
  canvas.dataset.across = String(across);
  canvas.hidden = false;
}

/** Plays the sizes in turn. Whatever starts later takes over. */
async function play(picture: HTMLImageElement, sizes: number[], wait: number): Promise<void> {
  const mine = ++run;
  await picture.decode();
  for (const size of calm.matches ? sizes.slice(-1) : sizes) {
    if (mine !== run) return;
    across = size;
    draw(picture);
    await new Promise((resolve) => setTimeout(resolve, wait));
  }
  if (mine === run && !real) canvas.hidden = true; // The painted picture is under it.
}
/** Without the photo, the painted picture under the canvas is the whole of it. */
function warn(error: unknown): void {
  canvas.hidden = true;
  console.warn('The portrait stays as painted:', error);
}

const load = () => (photo.src ||= canvas.dataset.portrait!);
function reveal(on: boolean): void {
  if (on === real) return;
  real = on;
  load();
  // From wherever it is, so that a change of mind halfway doesn't jump.
  const from = canvas.hidden ? PAINTED / 2 : across;
  const sizes = on
    ? SIZES.filter((size) => size > from)
    : SIZES.filter((size) => size >= PAINTED && size < from).reverse();
  void play(photo, sizes, 80).catch(warn);
}

box.addEventListener('pointerenter', ({ pointerType }) => pointerType !== 'touch' && reveal(true));
box.addEventListener('pointerleave', ({ pointerType }) => pointerType !== 'touch' && reveal(false));
frame.addEventListener('pointerup', ({ pointerType }) => pointerType === 'touch' && reveal(!real));
if (matchMedia('(hover: none)').matches) {
  new IntersectionObserver((entries) => reveal(entries.at(-1)!.isIntersecting), {
    rootMargin: '-40% 0px',
  }).observe(frame);
}

if (!calm.matches && frame.getBoundingClientRect().top > innerHeight) {
  across = SIZES[0]!;
  painted
    .decode()
    .then(() => run === 0 && draw(painted))
    .catch(warn);
  new IntersectionObserver(
    (entries, observer) => {
      if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
      observer.disconnect();
      if (!real)
        void play(
          painted,
          SIZES.filter((size) => size <= PAINTED),
          260,
        ).catch(warn);
    },
    { threshold: 0.6 },
  ).observe(frame);
}
// Once the page has what it needs, so that it is there by the time anyone points.
if (document.readyState === 'complete') load();
else addEventListener('load', load, { once: true });

export {};
