import type { Engine } from './engine/cycle_web.js';
import { places, type PlaceId, type Shape } from './places';

/** The engine's number for "as painted". There are six, and after the last comes the first. */
const SEASON = 3;
const SEASONS = 6;
/** The size of the paintings, in their own pixels. */
const SIZES: Record<Shape, [number, number]> = { wide: [1100, 616], upright: [600, 800] };
/** Seconds for a place to break up into big pixels, and for the next to come out of them. */
const LEAVE = 0.35;
const ARRIVE = 1.1;
/** Milliseconds before a picture that failed to load may be asked for again. */
const RETRY = 5000;
/** Milliseconds from opening the page in which the painting may still make an entrance. */
const ENTRANCE = 2000;

type Look = { x: number; y: number; across: number; hour: number; season: number };

function find<T extends Element>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`${selector} is missing from the page`);
  return element;
}

const root = document.documentElement;
/** Set while the words are away and the painting is shown whole; see global.css. */
const WHOLE = 'data-whole-painting';
const layer = find<HTMLElement>('[data-painting]');
const canvas = find<HTMLCanvasElement>('[data-painting] canvas');
const scenes = [...document.querySelectorAll<HTMLElement>('[data-scene]')];
const tools = document.querySelectorAll<HTMLElement>('[data-needs-engine]');
const bar = find<HTMLMetaElement>('meta[name=theme-color]');
const links = document.querySelectorAll<HTMLAnchorElement>('header nav a[href^="#"]');
const pause = find<HTMLButtonElement>('[data-pause]');
const upright = matchMedia('(max-aspect-ratio: 1/1)');
const stillness = matchMedia('(prefers-reduced-motion: reduce)');

const studio = find<HTMLElement>('.scene-projects');
const choices = [...document.querySelectorAll<HTMLButtonElement>('[data-choose]')];
const clock = find<HTMLInputElement>('[data-clock]');
const clockTime = find<HTMLElement>('[data-clock-time]');
const only = find<HTMLButtonElement>('[data-only]');
const palette = find<HTMLCanvasElement>('[data-palette]');

let engine: Engine | undefined;
let playing = true;
let seconds = 0;
let last = 0;
let frame = 0;
/** The place and shape on the canvas, such as "fitz-roy/wide". */
let drawn = '';
/** From 0, in big pixels, to 1, as painted. */
let arrived = 0;
let gray = 0;
/** The whole painting, as cropped to this window. */
let whole: Look;
let shown: Look | undefined;

const shape = (): Shape => (upright.matches ? 'upright' : 'wide');
const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const mix = (from: number, to: number, part: number) => from + (to - from) * part;
const smooth = (part: number) => part * part * (3 - 2 * part);

type Spot = { scene: HTMLElement; index: number; part: number };
let spot = here();
/** The scene in the middle of the window, and how far through it that is. Measured once a frame. */
function here(): Spot {
  const middle = innerHeight / 2;
  let index = scenes.findIndex((scene) => scene.getBoundingClientRect().bottom > middle);
  if (index < 0) index = scenes.length - 1;
  const { top, height } = scenes[index]!.getBoundingClientRect();
  return { scene: scenes[index]!, index, part: clamp((middle - top) / height) };
}

/** Turns "0.35 0.85 0.45" into the painting's own pixels. No view means all of it. */
function viewOf(words: string | undefined): Pick<Look, 'x' | 'y' | 'across'> {
  if (!words) return whole;
  const [x = 0.5, y = 0.5, across = 1] = words.split(' ').map(Number);
  const [width, height] = SIZES[shape()];
  return { x: x * width, y: y * height, across: across * whole.across };
}

/** Where the painting should be for this point in the page: scrolling is what makes the day go by. */
function target(): Look {
  const { scene, index, part } = spot;
  const { place, hour, seasons } = scene.dataset;
  const uncropped = root.hasAttribute(WHOLE);
  const before = scenes[index - 1]?.dataset;
  const tall = upright.matches;
  const view = (tall && scene.dataset.viewUpright) || scene.dataset.view;
  const from = (tall && scene.dataset.fromUpright) || scene.dataset.from;
  const viewBefore = (tall && before?.viewUpright) || before?.view;
  // A scene with a start of its own moves all the way through. Others settle, so they can be read.
  const way = from ? part : smooth(clamp(part / 0.45));
  const start = uncropped ? whole : viewOf(from ?? (before?.place === place ? viewBefore : view));
  const end = uncropped ? whole : viewOf(view);
  const [first = SEASON, second = first] = seasons?.split(' ').map(Number) ?? [];
  return {
    x: mix(start.x, end.x, way),
    y: mix(start.y, end.y, way),
    across: mix(start.across, end.across, way),
    hour: mix(Number(before?.hour ?? hour), Number(hour), way),
    season: mix(first, second, part),
  };
}

function draw(now: number): void {
  frame = 0;
  if (!engine || document.hidden || layer.dataset.state === 'still') return;
  spot = here();
  const goal = target();
  // Capped, so nothing jumps after a pause in frames.
  const step = Math.min(now - last, 100) / 1000;
  const from = shown ?? goal;
  const settled = Math.abs(goal.x - from.x) + Math.abs(goal.across - from.across) < 0.5;
  // The water changes a few times a second. Half the frames are enough for it, and kind to batteries.
  if (playing && settled && arrived === 1 && step < 0.03) return wake();
  last = now;

  const wanted = `${spot.scene.dataset.place}/${shape()}`;
  const leaving = wanted !== drawn && files.get(wanted)?.scene;
  if (playing) {
    seconds += step;
    const part = 1 - Math.exp(-5 * step);
    for (const key of ['x', 'y', 'across', 'hour', 'season'] as const) {
      from[key] = mix(from[key], goal[key], part);
    }
    shown = { ...from };
    arrived = clamp(arrived + (leaving ? -step / LEAVE : step / ARRIVE));
    gray = mix(gray, only.ariaPressed === 'true' && spot.scene === studio ? 1 : 0, part);
  } else {
    shown = goal;
    arrived = leaving ? 0 : 1;
    gray = only.ariaPressed === 'true' && spot.scene === studio ? 1 : 0;
  }
  if (leaving && arrived === 0) {
    show(wanted, leaving);
    shown = target();
    if (!playing) arrived = 1;
  } else if (wanted !== drawn && !files.has(wanted)) void fetchScene(wanted).catch(warn);

  paint(shown);
  if (playing) wake();
}

function paint({ x, y, across, hour, season }: Look): void {
  if (!engine) return;
  const time = hour % 24; // The page ends on the next morning.
  engine.look_at(x, y, across);
  engine.set_gray(gray);
  engine.draw(seconds, time, ((season % SEASONS) + SEASONS) % SEASONS, arrived);
  if (spot.scene === studio) paintPalette(engine.paints(seconds, time, SEASON));
}

const swatches = palette.getContext('2d')!;
const swatchData = swatches.createImageData(palette.width, palette.height);
/** The painting's 256 colours at this moment, one pixel each. */
function paintPalette(paints: Uint8Array): void {
  swatchData.data.set(paints.subarray(0, swatchData.data.length));
  swatches.putImageData(swatchData, 0, 0);
}

/** Asks for one more frame, which asks for the next while the painting is playing. */
function wake(): void {
  frame ||= requestAnimationFrame(draw);
}

function setState(state: 'still' | 'moving'): void {
  for (const still of layer.querySelectorAll('picture')) {
    still.toggleAttribute(
      'data-under',
      state === 'moving' && getComputedStyle(still).display !== 'none',
    );
  }
  layer.dataset.state = state;
  root.toggleAttribute('data-moving', state === 'moving' && playing);
  for (const tool of tools) {
    tool.hidden = state === 'still';
    tool.style.visibility = '';
  }
}

function fit(): void {
  // Beyond 2 the picture's own pixels are already sharp, and phones get warm.
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(canvas.clientWidth * scale);
  canvas.height = Math.round(canvas.clientHeight * scale);
}

function measure(): void {
  const [x = 0, y = 0, across = 0] = engine!.look_at_all();
  whole = { x, y, across, hour: 0, season: SEASON };
}

/** The part of the picture to keep, from the same CSS that places the still. */
function focus(id: string): [number, number] {
  layer.dataset.place = id;
  const [across = 50, down = 50] = getComputedStyle(canvas)
    .objectPosition.split(' ')
    .map((part) => parseFloat(part));
  return [across / 100, down / 100];
}

type File = { scene?: Uint8Array; arriving: Promise<Uint8Array> };
const files = new Map<string, File>();

/** Fetches a scene once. One that failed is asked for again the next time it is wanted. */
function fetchScene(name: string): Promise<Uint8Array> {
  const known = files.get(name);
  if (known) return known.arriving;
  const arriving = (async () => {
    const response = await fetch(`/places/${name}.cycz`, { priority: 'low' });
    if (!response.ok || !response.body) throw new Error(`${name} did not load: ${response.status}`);
    const scene = response.body.pipeThrough(new DecompressionStream('gzip'));
    return new Uint8Array(await new Response(scene).arrayBuffer());
  })();
  const file: File = { arriving };
  files.set(name, file);
  arriving.then(
    (scene) => {
      file.scene = scene;
      wake(); // While paused, nothing else would draw it.
    },
    // Not at once, or a lost connection would be asked sixty times a second.
    () => setTimeout(() => files.delete(name), RETRY),
  );
  return arriving;
}

const optionsFor = (name: string) => {
  const { id, effectsOff, effectsOn } = places.find((place) => name.startsWith(place.id))!;
  return [...focus(id), effectsOff, effectsOn] as const;
};

function show(name: string, scene: Uint8Array): void {
  engine!.set_scene(scene, ...optionsFor(name));
  drawn = name;
  measure();
}

const warn = (error: unknown) => console.warn('The painting stays where it is for now:', error);

/** Leaves the still in view for good. It is a complete picture, so visitors are not told. */
function giveUp(error: unknown): void {
  console.warn('The painting stays still:', error);
  engine = undefined;
  setState('still');
  travel();
}

/** What changes with the scene in words, colour and stills. The engine sees to the painting itself. */
function travel(): void {
  const { scene, index } = spot;
  const ink = getComputedStyle(scene).getPropertyValue('--ink').trim();
  root.style.setProperty('--sky', ink);
  bar.content = ink; // Phones colour the bar above the page to match.
  for (const link of links) {
    const current = scene.querySelector(link.hash);
    if (current) link.ariaCurrent = 'location';
    else link.removeAttribute('aria-current');
  }
  if (!engine) {
    layer.dataset.place = scene.dataset.place;
    layer.dataset.light = Number(scene.dataset.hour) % 24 >= 20 ? 'night' : 'day';
    return;
  }
  // The next place, before it is needed.
  const next = scenes.slice(index).find(({ dataset }) => dataset.place !== scene.dataset.place);
  if (next && next === scenes[index + 1])
    void fetchScene(`${next.dataset.place}/${shape()}`).catch(warn);
}

/** Changes the place in the Color Cycle section. The rest of the walk goes on as before. */
export function showPlace(id: PlaceId): void {
  studio.dataset.place = id;
  for (const choice of choices) choice.ariaPressed = String(choice.dataset.choose === id);
  for (const words of document.querySelectorAll<HTMLElement>('[data-about]')) {
    words.hidden = words.dataset.about !== id;
  }
  travel();
  wake();
}

const { gpu, connection } = navigator as {
  gpu?: { requestAdapter(): Promise<object | null> };
  connection?: { saveData?: boolean };
};
const mayMove = !!gpu && !stillness.matches && !connection?.saveData;

async function start(): Promise<void> {
  if (!mayMove || !(await gpu!.requestAdapter())) return setState('still');

  const [{ default: init, Engine }, { default: wasm }] = await Promise.all([
    import('./engine/cycle_web.js'),
    import('./engine/cycle_web_bg.wasm?url'),
  ]);
  await init({ module_or_path: fetch(wasm) });
  const name = `${spot.scene.dataset.place}/${shape()}`;
  const scene = await fetchScene(name).catch(async (error: unknown) => {
    warn(error);
    await new Promise((resolve) => setTimeout(resolve, RETRY + 100));
    return fetchScene(name);
  });

  fit();
  const started = await Engine.create(canvas, scene, ...optionsFor(name));
  if (stillness.matches) return; // Asked for while it was loading.
  engine = started;
  drawn = name;
  measure();
  const goal = target();
  if (performance.now() < ENTRANCE && scrollY === 0) {
    // The still breaks into big pixels, and comes back out of them alive, from nearer the falls.
    shown = { ...goal, y: goal.y * 0.7, across: goal.across * 0.7 };
  } else {
    // Someone is reading by now, so it takes the still's place without a stir.
    shown = goal;
    arrived = 1;
  }

  // Phones drop the graphics chip's work when a page is in the background. The still takes over.
  // shortcut: it stays still until the page is opened again; start the engine afresh if people notice.
  const device = started.gpu_device as { lost: Promise<{ message: string }> } | undefined;
  void device?.lost.then((reason) => giveUp(reason.message));

  new ResizeObserver(() => {
    if (!engine) return;
    fit();
    engine.resize(canvas.width, canvas.height);
    measure();
    shown = target();
    paint(shown); // A new size wipes the canvas.
    wake();
  }).observe(canvas);

  setState('moving');
  travel();
  wake();
}

let place = -1;
addEventListener(
  'scroll',
  () => {
    spot = here();
    if (spot.index !== place) travel();
    place = spot.index;
    wake();
  },
  { passive: true },
);

for (const choice of choices) {
  choice.addEventListener('click', () => showPlace(choice.dataset.choose as PlaceId));
}

const time = new Intl.DateTimeFormat(root.lang, {
  hour: 'numeric',
  minute: '2-digit',
  timeZone: 'UTC',
});
function tellTime(): void {
  const words = time.format(Number(clock.value) * 3_600_000);
  clockTime.textContent = words;
  clock.ariaValueText = words;
}
tellTime();
clock.addEventListener('input', () => {
  studio.dataset.hour = String(24 + Number(clock.value));
  tellTime();
  wake();
});
only.addEventListener('click', () => {
  only.ariaPressed = String(only.ariaPressed !== 'true');
  wake();
});
pause.addEventListener('click', () => {
  playing = !playing;
  pause.ariaLabel = (playing ? pause.dataset.pause : pause.dataset.play)!;
  pause.toggleAttribute('data-paused', !playing);
  root.toggleAttribute('data-moving', playing);
  wake();
});

const wholeButton = find<HTMLButtonElement>('header [data-whole]');
/** Where the keyboard was, for when the words come back. */
let opener: HTMLElement = wholeButton;
function showWhole(on: boolean): void {
  root.toggleAttribute(WHOLE, on);
  wholeButton.ariaLabel = (on ? wholeButton.dataset.wordsBack : wholeButton.dataset.whole)!;
  // The painting's new size draws it again; see the ResizeObserver.
  if (on) wholeButton.focus({ preventScroll: true });
  else opener.focus({ preventScroll: true });
}
for (const button of [wholeButton, find<HTMLButtonElement>('[data-see-whole]')]) {
  button.addEventListener('click', (event) => {
    event.stopPropagation(); // Or the page would take it for a tap on the painting.
    const on = !root.hasAttribute(WHOLE);
    if (on) opener = button;
    showWhole(on);
  });
}
// A tap on the painting brings the words back, and so does going somewhere in the page.
document.addEventListener('click', ({ target }) => {
  if (!root.hasAttribute(WHOLE) || !(target instanceof Element)) return;
  if (!target.closest('header') || target.closest('a[href^="#"]')) {
    opener = wholeButton;
    showWhole(false);
  }
});
addEventListener('keydown', ({ key }) => {
  // The first Escape is for an open menu.
  if (key === 'Escape' && root.hasAttribute(WHOLE) && !document.querySelector(':popover-open')) {
    showWhole(false);
  }
});

document.addEventListener('visibilitychange', wake);
stillness.addEventListener('change', () => {
  if (stillness.matches) giveUp('the visitor asked for less motion');
});
// The big pixels sharpen when the first still arrives, unless it was there before this script.
const first = find<HTMLImageElement>('[data-still] img');
if (!first.complete) {
  first.dataset.enter = 'waiting';
  first.addEventListener('load', () => (first.dataset.enter = 'now'), { once: true });
}
travel();
if (mayMove) {
  // Their room is kept from the start, or a link to a section below them would land in the wrong place.
  for (const tool of tools) {
    tool.hidden = false;
    tool.style.visibility = 'hidden';
  }
}

// After everything the page needs, so the words never wait for it.
const begin = () => void start().catch(giveUp);
if (document.readyState === 'complete') begin();
else addEventListener('load', begin, { once: true });
