# zachlamb.io on Astro: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild zachlamb.io on Astro, with one living painting behind the page that goes from morning to night.

**Architecture:** Pages are prerendered HTML. One fixed layer holds a still picture and a canvas; solid paper sections scroll over it and leave three openings. Only `/api/contact` and a catch-all redirect run on the server.

**Tech stack:** Astro 7.5, `@astrojs/vercel` 12, Tailwind 4 (`@tailwindcss/vite`), TypeScript, Vitest, Playwright, and Color Cycle's compiled WebGPU engine.

**Spec:** `docs/superpowers/specs/2026-12-25-astro-living-painting-design.md`

## Global constraints

- Branch `astro-rebuild` from `origin/main`. Never push to `main`. Merging and publishing wait for Zach.
- Only the three places named below, and no Rust source. This repository is public.
- Colours: ink `#101c30`, paper `#e9f0f3`, link `#0b5c7d`. Text contrast at least 4.5:1.
- Under 30 KB of gzipped JavaScript before the painting. Largest paint under 2 s on throttled mobile.
- No React, Motion, Sentry, icon package, `clsx` or `tailwind-merge`. The platform first: `popover` for menus, `<details>` for earlier roles, CSS for movement (about 0.2 s, named properties, never `all`).
- Environment variable names stay as they are in Vercel. `NEXT_PUBLIC_CONTACT_EMAIL` is read at build time through `process.env`.
- Section ids stay: `about`, `projects`, `proof`, `experience`, `endorsements`, `skills`, `contact`.
- Existing copy stays word for word, except where Task 4 lists a change.

## Review focus

1. Two places chosen quickly, or on a slow connection: the last one wins, and name and picture never disagree. (Task 3)
2. The graphics chip drops the canvas, as phones do in the background: the still shows, never a blank layer. (Task 3)
3. Turning a phone: the other picture loads and the place stays the same. (Task 3)
4. German words and Japanese or Chinese text at 320 px: nothing is cut off or scrolls sideways. (Task 4)
5. The form is sent twice, or without JavaScript: the button is off while sending; without scripts the email link takes its place. (Task 5)

## Files

```
astro.config.mjs  vercel.json  playwright.config.ts
src/pages/[locale]/{index,privacy}.astro
src/pages/api/contact.ts  [...path].ts  404.astro  robots.txt.ts  sitemap.xml.ts
src/layouts/Base.astro              head, header, footer, analytics
src/components/{Painting,Work,Experience,Contact}.astro   the rest stay in index.astro
src/painting/engine/                compiled engine, with SOURCE.md naming commit 784ce75
src/painting/{places,painting}.ts   the facts; the loop
src/scripts/contact.ts
src/{data,lib,messages,styles}/
src/assets/places/                  stills
public/places/<id>/{wide,upright}.cycz
tests/e2e/{painting,page,contact}.spec.ts
```

---

### Task 1: Astro serves every current address

**Files:** the config files, `Base.astro` and the pages, with a plain home page for now. Move `data/`, `lib/{i18n,json-ld,rate-limit}.ts` and `messages/` under `src/`. Delete `app/`, `components/`, `hooks/`, `proxy.ts`, `next.config.ts`, `@types/`, the Sentry files, and `lib/{fonts,icons,trail-route,waypoints,utils}.ts`.

**Produces:** `redirectFor(path: string, cookie: string | undefined, acceptLanguage: string | null): string | null` in `src/lib/redirect.ts`, where null means 404.

- [ ] Port `proxy.test.ts` to `src/lib/redirect.test.ts`: cookie beats `Accept-Language`; `/fr/about` gives `/en/about`; `/privacy` gives `/en/privacy`; `/foo/bar` gives `/en/foo/bar`. Add three: `//evil.com` never yields a location starting `//`; `/llms.txt` gives null; `/en/nope` gives null, so it cannot redirect to itself. Run; expect failure.
- [ ] Implement `redirectFor`; answer 307 from `[...path].ts`. Run; expect a pass.
- [ ] Port `route.test.ts` with the same meaning, then the route and rate limiter, unchanged except that Sentry calls become `console.error` or `console.warn`. Test that a failed send logs no name, email or message.
- [ ] Configure Astro: `trailingSlash: 'never'`, the Vercel adapter with `staticHeaders: true`, `security.csp` with today's directives, `script-src` as `'self' 'wasm-unsafe-eval'` plus Astro's hashes, and no `'unsafe-inline'` for scripts. The other security headers go in `vercel.json`, with `"framework": "astro"`.
- [ ] Port privacy, robots, sitemap, 404, metadata, language links and JSON-LD (through `toJsonLd`). English's canonical becomes `/en`, since `/` redirects. Add `theme-color` and `color-scheme`.
- [ ] Update `package.json`, ESLint (add `eslint-plugin-astro` with its accessibility rules, which use the installed `eslint-plugin-jsx-a11y`; remove `eslint-config-next` and `eslint-plugin-testing-library`), Prettier, CI, `scripts/pre-push-checks.sh` and the README.
- [ ] Run `npm run lint && npm run typecheck && npm test && npm run build`; expect all to pass, with 12 prerendered language pages. Commit.

### Task 2: The places and their stills

**Produces**, in `src/painting/places.ts`:

```ts
type Shape = 'wide' | 'upright';
type PlaceId = 'columbine-lake' | 'enchantments' | 'fitz-roy';
type Place = {
  id: PlaceId;
  name: string;
  focus: Record<Shape, [number, number]>;
  effectsOff: string[];
  effectsOn: string[];
};
const places: readonly Place[]; // in that order
```

- [ ] Test that every place has both `.cycz` files, that they start `CYC5` once unzipped, and that no other place is in `public/places`. Run; expect failure.
- [ ] Copy the WebGPU engine and the six scene files; take the settings from each `scene.json` and `look.css`. Run; expect a pass.
- [ ] Stills: the wide day and night pictures already exist as `card-day.jpg` and `card-night.jpg`. Capture the upright ones once from the Places site at 10:00 and 22:00, at 600 x 800. No capture script is kept. Look at all twelve. Commit.

### Task 3: The living painting

**Files:** `src/components/Painting.astro`, `src/painting/painting.ts`, `tests/e2e/painting.spec.ts`.

**Produces:** the `[data-painting]` layer with `data-state="still" | "moving"` and `data-place`; `showPlace(id: PlaceId): Promise<void>`. An opening is any element with `data-hour`; the loop eases the light towards the hour of the one filling most of the screen.

- [ ] Write browser tests: the still is in the HTML with scripts off; with reduced motion, data saver or no WebGPU, no `.wasm` or `.cycz` is requested; with `.wasm` blocked the state stays `still` and nothing is thrown; two quick choices with the first file delayed end on the second, in name and picture; losing the graphics device returns to `still`; crossing square loads the other shape and keeps the place; "Pause" stops frames and becomes "Play". Run; expect failure.
- [ ] Implement. The layer is fixed, 100 `lvh`, behind everything, hidden from screen readers, and takes no pointer or touch events. The engine loads after the page's `load` event and fades over the still. At most 2 device pixels. Drawing stops when no opening is on screen or the tab is hidden.
- [ ] Without the engine, the night still fades in for the contact section and choosing a place swaps the still.
- [ ] Run; expect a pass. Watch it in real Chrome from morning to night. Commit.

### Task 4: The page

- [ ] Look at three strong personal sites past the opening and on a phone. Note one relationship worth borrowing, then close them.
- [ ] Change messages in all six languages. Remove the taglines, map, trail and interlude keys; "View full trail history" becomes "View earlier roles"; "Note left at base camp" becomes "Message sent". Add pause, play, where each place is, and Color Cycle's text. The parity test must pass. Color Cycle in English: "These are my own photos, repainted as living pictures. The image never changes; the water moves because its colors do, the way 1990s games did it. A Rust engine draws it on your graphics chip."
- [ ] Write browser tests at 320, 390, 768, 1440 and 1920 px: no sideways scrolling in any language; name, role and "Get in Touch" inside the first screen; one `h1` and no skipped heading level; every header link lands clear of the header; the menu closes with Escape and returns focus; choosing a language sets `NEXT_LOCALE`.
- [ ] Write the legibility test: for each place, shape and opening, hide the words, capture what is behind them, and require 4.5:1 against the text colour for at least 95% of those pixels. The old hero would have failed this.
- [ ] Build the sections in the spec's order. Place buttons are real buttons with `aria-pressed`, a small picture and a name; the place's name and location are announced politely when they change.
- [ ] Details from the interface review: a two-tone focus ring that shows on water and paper; safe-area padding for notched phones; `translate="no"` on the name, Color Cycle and place names; width, height and high priority on the still; preloaded fonts with `swap`; balanced headings; tabular figures for years; `touch-action: manipulation`; hover, active and focus states on every control.
- [ ] Jersey 15 comes with its licence file, and so does Figtree.
- [ ] Links in Color Cycle go to `https://places.snacks-account.workers.dev` and its `/how`.
- [ ] Run; expect a pass. Then run the design skill's `look.mjs` with `--full`, compare the weakest view with a peer, fix it, and commit.

### Task 5: The contact form

- [ ] Write browser tests with `/api/contact` faked, so no email is sent: success replaces the form, moves focus to the message, and "Send another" brings it back; a 429 shows the server's words politely and keeps what was typed; a dropped connection shows `contact.fallbackError`; the button is off only while sending; with scripts off, the email link takes the form's place. Run; expect failure.
- [ ] Implement in `src/scripts/contact.ts`, with the browser's own field checks and `textContent` only for server words. Run; expect a pass. Commit.

### Task 6: Sharing image, budgets and preview

- [ ] Make one 1200 x 630 sharing image from Columbine Lake with the name and role.
- [ ] Test that the gzipped scripts loaded before the painting total under 30 KB. Run Lighthouse once on a throttled phone and record the numbers.
- [ ] Check the privacy page's list of services against what ships, and search the built files for secrets, the personal inbox address and picture location data.
- [ ] Add the browser tests to CI. Run the whole gate once: lint, format, typecheck, unit, build, browser tests, `npm audit`.
- [ ] Whole-branch review with the web guidelines, then fix what matters.
- [ ] After a scan for sensitive data, push the branch and open a pull request. Check the Vercel preview: redirects, headers, no content-policy errors, and the painting in Chrome and Safari. Give Zach the link.
