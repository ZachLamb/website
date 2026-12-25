import type { Engine } from './engine/cycle_web.js';
import { places, type PlaceId, type Shape } from './places';

/** The engine's number for "as painted". */
const SEASON = 3;
/** The hour of the first opening, where the light starts. */
const MORNING = 10;

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`${selector} is missing from the page`);
  return element;
}

const layer = find<HTMLElement>('[data-painting]');
const canvas = find<HTMLCanvasElement>('[data-painting] canvas');
const openings = [...document.querySelectorAll<HTMLElement>('[data-hour]')];
const pauses = [...document.querySelectorAll<HTMLButtonElement>('[data-pause]')];
const choices = [...document.querySelectorAll<HTMLButtonElement>('[data-choose]')];
const upright = matchMedia('(max-aspect-ratio: 1/1)');
const stillness = matchMedia('(prefers-reduced-motion: reduce)');

let engine: Engine | undefined;
let playing = true;
let seconds = 0;
let light = MORNING;
let last = 0;
let frame = 0;
/** Counts requests for a picture, so that only the latest one is shown. */
let request = 0;
/** How much of the window each opening fills, in pixels. */
const showing = new Map<Element, number>();

const placeOf = (id: PlaceId) => places.find((place) => place.id === id)!;

/** The hour of the opening that fills most of the window, or undefined while paper covers the painting. */
function hourShowing(): number | undefined {
  const [most] = openings
    .filter((opening) => showing.get(opening))
    .sort((a, b) => showing.get(b)! - showing.get(a)!);
  return most && Number(most.dataset.hour);
}

function setState(state: 'still' | 'moving'): void {
  layer.dataset.state = state;
  for (const pause of pauses) pause.hidden = state === 'still';
}

function draw(now: number): void {
  frame = 0;
  const hour = hourShowing();
  if (!engine || layer.dataset.state === 'still' || hour === undefined || document.hidden) return;
  // Capped, so the water doesn't jump after a pause in frames.
  const step = Math.min(now - last, 100) / 1000;
  last = now;
  if (playing) {
    seconds += step;
    light += (hour - light) * (1 - Math.exp(-1.5 * step));
  } else light = hour;
  engine.draw(seconds, light, SEASON, 1);
  if (playing) wake();
}

/** Asks for one more frame, which asks for the next while the painting is playing and in view. */
function wake(): void {
  frame ||= requestAnimationFrame(draw);
}

function fit(): void {
  // Beyond 2 the picture's own pixels are already sharp, and phones get warm.
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);
}

/** The part of the picture to keep, from the same CSS that places the still. */
function focus(): [number, number] {
  const [across = 50, down = 50] = getComputedStyle(canvas)
    .objectPosition.split(' ')
    .map((part) => parseFloat(part));
  return [across / 100, down / 100];
}

async function loadScene(id: PlaceId): Promise<Uint8Array> {
  const shape: Shape = upright.matches ? 'upright' : 'wide';
  const response = await fetch(`/places/${id}/${shape}.cycz`, { priority: 'low' });
  if (!response.ok || !response.body) throw new Error(`${id} did not load: ${response.status}`);
  const scene = response.body.pipeThrough(new DecompressionStream('gzip'));
  return new Uint8Array(await new Response(scene).arrayBuffer());
}

/** Leaves the still in view for good. It is a complete picture, so visitors are not told. */
function giveUp(error: unknown): void {
  console.warn('The painting stays still:', error);
  engine = undefined;
  setState('still');
}

/** Changes the place: at once in words and as a still, then moving once its picture has arrived. */
export async function showPlace(id: PlaceId): Promise<void> {
  const mine = ++request;
  layer.dataset.place = id;
  for (const choice of choices) {
    choice.setAttribute('aria-pressed', String(choice.dataset.choose === id));
  }
  for (const words of document.querySelectorAll<HTMLElement>('[data-about]')) {
    words.hidden = words.dataset.about !== id;
  }
  if (!engine) return;
  setState('still');
  try {
    const scene = await loadScene(id);
    if (mine !== request || !engine) return;
    const { effectsOff, effectsOn } = placeOf(id);
    engine.set_scene(scene, ...focus(), effectsOff, effectsOn);
    engine.draw(seconds, light, SEASON, 1);
    setState('moving');
    wake();
  } catch (error) {
    // A newer choice may be on its way, and one missing picture is no reason to stop the rest.
    if (mine === request) console.warn('The painting stays still for now:', error);
  }
}

async function start(): Promise<void> {
  const { gpu, connection } = navigator as {
    gpu?: { requestAdapter(): Promise<object | null> };
    connection?: { saveData?: boolean };
  };
  if (stillness.matches || connection?.saveData || !(await gpu?.requestAdapter())) return;

  const [{ default: init, Engine }, { default: wasm }] = await Promise.all([
    import('./engine/cycle_web.js'),
    import('./engine/cycle_web_bg.wasm?url'),
  ]);
  await init({ module_or_path: fetch(wasm) });
  // The place or the shape can change while the first picture is on its way.
  let mine: number;
  let scene: Uint8Array;
  let id: PlaceId;
  do {
    mine = request;
    id = layer.dataset.place as PlaceId;
    scene = await loadScene(id);
  } while (mine !== request);

  fit();
  const { effectsOff, effectsOn } = placeOf(id);
  const started = await Engine.create(canvas, scene, ...focus(), effectsOff, effectsOn);
  if (stillness.matches) return; // Asked for while it was loading.
  engine = started;

  // Phones drop the graphics chip's work when a page is in the background. The still takes over.
  // shortcut: it stays still until the page is opened again; start the engine afresh if people notice.
  const device = started.gpu_device as { lost: Promise<{ message: string }> } | undefined;
  void device?.lost.then((reason) => giveUp(reason.message));

  new ResizeObserver(() => {
    if (!engine) return;
    fit();
    engine.resize(canvas.width, canvas.height);
    engine.draw(seconds, light, SEASON, 1); // A new size wipes the canvas.
  }).observe(canvas);

  if (mine !== request) return showPlace(layer.dataset.place as PlaceId);
  started.draw(seconds, light, SEASON, 1);
  setState('moving');
  wake();
}

const watcher = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting, intersectionRect } of entries) {
      showing.set(target, isIntersecting ? intersectionRect.height : 0);
    }
    const hour = hourShowing();
    if (hour !== undefined) layer.dataset.light = hour >= 21 ? 'night' : 'day';
    wake();
  },
  { threshold: Array.from({ length: 21 }, (_, i) => i / 20) },
);
for (const opening of openings) watcher.observe(opening);

for (const choice of choices) {
  choice.addEventListener('click', () => void showPlace(choice.dataset.choose as PlaceId));
}
for (const pause of pauses) {
  pause.addEventListener('click', () => {
    playing = !playing;
    for (const { dataset, firstElementChild } of pauses) {
      firstElementChild!.textContent = (playing ? dataset.pause : dataset.play)!;
    }
    wake();
  });
}
upright.addEventListener('change', () => void showPlace(layer.dataset.place as PlaceId));
document.addEventListener('visibilitychange', wake);
stillness.addEventListener('change', () => {
  if (stillness.matches) giveUp('the visitor asked for less motion');
});

// After everything the page needs, so the words never wait for it.
const begin = () => void start().catch(giveUp);
if (document.readyState === 'complete') begin();
else addEventListener('load', begin, { once: true });
