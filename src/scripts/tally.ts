const canvas = document.querySelector<HTMLCanvasElement>('[data-tally]')!;
const stage = canvas.parentElement!;
const track = stage.parentElement!;
const context = canvas.getContext('2d')!;
const stillness = matchMedia('(prefers-reduced-motion: reduce)');

const ITEMS = 409;
const STACKS = 10;
// From the lake's own palette, water and rock.
const COLORS = ['#ffffff', '#c9f1f2', '#7fd6dd', '#f4cf9a', '#e9a878', '#5fb3cf'];

/** The same scatter on every visit. */
const chance = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};
const ease = (t: number) => t * t * (3 - 2 * t);
const clamp = (t: number) => Math.min(Math.max(t, 0), 1);

function draw(): void {
  const { width, height } = canvas;
  const scale = width / canvas.clientWidth;
  const { top, height: length } = track.getBoundingClientRect();
  const room = length - stage.clientHeight;
  // Done a little before the stage lets go, so the ten stacks can be seen.
  const progress = stillness.matches || room <= 0 ? 1 : clamp((64 - top) / (room * 0.8));

  const wide = canvas.clientWidth >= 1024;
  // Ten stacks across the room beside the words, or above them on a phone.
  const across = wide ? 3 : 4;
  const margin = (wide ? 40 : 20) * scale;
  // Clear of the box of words, which is 35rem wide; see .plate-wide in global.css.
  const from = wide ? (Math.max(0, canvas.clientWidth / 2 - 576) + 624) * scale : margin;
  const space = width - margin - from;
  const step = Math.min(space / (STACKS * (across + 0.8)), 16 * scale);
  const size = Math.round(step * 0.78);
  const gap = step * (across + 0.8);
  const left = width - margin - gap * STACKS + step * 0.8;
  const floor = height * (wide ? 0.62 : 0.24);

  context.clearRect(0, 0, width, height);
  for (let i = 0; i < ITEMS; i++) {
    const stack = i % STACKS;
    const place = Math.floor(i / STACKS);
    const start = chance(i + 900) * 0.45;
    const t = ease(clamp((progress - start) / 0.55));
    const fromX = chance(i) * width;
    const fromY = chance(i + 400) * height * 0.94;
    const toX = left + stack * gap + (place % across) * step;
    const toY = floor - Math.floor(place / across) * step;
    context.fillStyle = COLORS[stack % COLORS.length]!;
    context.fillRect(
      Math.round(fromX + (toX - fromX) * t),
      Math.round(fromY + (toY - fromY) * t),
      size,
      size,
    );
  }
}

let frame = 0;
const wake = () => {
  frame ||= requestAnimationFrame(() => {
    frame = 0;
    const { top, bottom } = stage.getBoundingClientRect();
    if (bottom > 0 && top < innerHeight) draw(); // Every scroll of the page comes by here.
  });
};
new ResizeObserver(() => {
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);
  draw();
}).observe(canvas);
addEventListener('scroll', wake, { passive: true });
stillness.addEventListener('change', wake);
