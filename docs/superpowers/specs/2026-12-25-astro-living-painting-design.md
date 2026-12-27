# zachlamb.io on Astro, with a living painting

> **Changed the same day, at Zach's request, to be more immersive.** This replaces what is said below about layout, colours and when the place changes:
>
> - There is no paper. The painting fills the window behind every section, and the words sit in shade that breaks up in a Bayer dither where it meets the painting.
> - Scrolling is one day's walk: morning at Columbine Lake, down into its water, the Enchantments while the seasons turn back through the jobs, Fitz Roy at sunset, then stars. The place, hour, season and camera come from `data-` attributes on each scene; `src/painting/painting.ts` moves between them.
> - The name, role and first steps sit in a small dialog box in the lower left corner, like a 1990s game. The box opens and its words type in; the painting breaks into big pixels and comes back moving; each section's words enter once as they are scrolled to (`src/scripts/enter.ts`). None of it runs with reduced motion.
> - Color Cycle has the live palette, the time of day, and a switch that shows only the colours that cycle.
> - 409 pixels gather into ten even stacks. The split is for the picture; the real one isn't known.
> - Pause is in the header, because the painting now moves behind every section.

Date: 2026-12-25. Status: approved by Zach, then revised after design, simplicity and interface reviews; the revision is waiting for approval.

## Intent

Rebuild zachlamb.io from scratch. It stays outdoorsy, and a variation of Zach's Color Cycle paintings replaces the hero banner.

Decided by Zach: start from scratch, keep the nature theme, put the paintings at the top, use Astro.
Assumed (from the August 2026 design notes): the main readers are recruiters and hiring managers scanning quickly.
Everything else here is a proposal, marked where the choice matters.

## Goals

- Name, role and a way to get in touch are readable within three seconds, before the painting's engine loads.
- The painting is what people remember, and it carries through the page instead of stopping at the first screen.
- Every page works as plain HTML. JavaScript is for the painting, the menu and the form.
- All current addresses keep working.

Non-goals: a blog, a CMS, dark mode, project case studies beyond Color Cycle, redesigning the Places site.

It has failed if: words are hard to read over a painting, the picture slows down reading, or it feels like a tech demo with a resume attached.

## Approaches

|                             | For                                                              | Against                                                                       |
| --------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| **Astro 7 (Zach's choice)** | Plain HTML by default; same Vite 8 and TypeScript as Color Cycle | Components and most tests are rewritten; no longer a React sample             |
| Next.js 16                  | Least risk; React on show                                        | About 222 KB of compressed JavaScript today; the engine needs a React wrapper |
| SvelteKit 3                 | Syntax's own site uses it                                        | Built more for apps than a mostly static page                                 |

## The idea: one day at the lake

One painting stays fixed behind the page. The reading sections are solid paper that slides over it. The paper has three openings, and each
time the lake comes back it is later in the day: morning behind the name, golden evening in the middle, night with stars behind the contact form.

```
 Zach Lamb       Work  Experience  Contact  English
              cliffs in morning light
~~~~~~~~~~~~~~~~~~~ moving water ~~~~~~~~~~~~~~~~~~~
 Zach Lamb
 Lead UI Developer
 I lead a UI engineering team, run its...
 [Get in Touch]  See My Experience             Pause
====================================================
 paper: How I lead
====================================================
              the same lake, golden evening
 Color Cycle: these are my own photos, repainted...
 [Columbine Lake] [The Enchantments] [Fitz Roy]
====================================================
 paper: Before and after, Experience, Kind words, Toolkit
====================================================
              the same lake, night, stars
              contact form on a solid panel
```

### The painting

- Opens on **Columbine Lake**: it is in Colorado, and its water gives the words a calm, dark place on wide and upright pictures.
- The place is chosen in the Color Cycle section, where the painting is the subject. Three buttons, each with a small picture of its place: Columbine Lake, **The Enchantments**, **Fitz Roy**. All three have a calm lower left for the words, because the choice stays for the rest of the page.
- It never changes place on its own.
- The hours are 10 am, 6:30 pm and 10 pm, not the visitor's own time, so everyone sees the day pass.
- A still picture is in the HTML from the start and the moving one fades in over it. The still remains with reduced motion, data saver, no JavaScript, no WebGPU, or if the engine fails.
- "Pause" is in the opening and in the Color Cycle section. Drawing also stops while paper covers the painting or the tab is hidden.
- Phones get the upright picture. A swipe always scrolls the page.

### The page

|     | Section                 | What it answers                                                           |
| --- | ----------------------- | ------------------------------------------------------------------------- |
| 1   | Opening, morning        | Who is this, and how do I get in touch?                                   |
| 2   | How I lead              | What does the job look like day to day?                                   |
| 3   | Color Cycle, evening    | What has Zach made? Choose a place; links to Places and "How it was made" |
| 4   | Before and after        | Can Zach bring order to a mess? 409 to 10, as two large numbers           |
| 5   | Experience              | Where has Zach done it? Four recent roles, earlier ones folded            |
| 6   | Kind words              | What do people say? Three quotes, in full                                 |
| 7   | Toolkit and credentials | Is it a fit for the role? Skills, degree, certifications                  |
| 8   | Contact, night          | How do I get in touch? Form, email, LinkedIn, resume                      |

The trail map, poster scenery, rotating taglines and trail wording are removed. Existing copy is otherwise kept. Color Cycle's text and
the small labels are new, in all six languages; the five translations should be checked by a speaker if possible.

### Look

- Colours come from the lake: ink `#101c30`, a cool mist `#e9f0f3` for paper, and deep water `#0b5c7d` for links. The cool paper replaces cream, which belongs to the old poster look.
- Jersey 15, the pixel lettering from Places, only for the name and place names. It belongs to the paintings; on every heading it would make the page look like a game. Figtree for everything else, and the system font for Japanese and Chinese.
- The header is one solid ink bar that stays put, so it reads the same over water and paper.
- No cards, badges or section numbers. Size and space do the grouping.
- Movement is short (about 0.2 s) and only in response to the visitor, apart from the painting.

## How it is built

- Astro 7 with the Vercel adapter, TypeScript, Tailwind 4. No React, no Motion. Pages are built ahead of time; only `/` (language choice) and `/api/contact` run on the server.
- `src/painting/` holds the engine's WebGPU build (about 80 KB compressed) and a small loader, copied from `color-cycle` with the source commit noted. The older WebGL2 build is left out: it is 900 KB to download, and browsers that need it get the still. Only the three places' files are copied. No other place is.
  This repository is public and Color Cycle's is private, so this publishes those three paintings' files and the compiled engine, but not its Rust source.
- Data files, messages, rate limiting and the contact route's checks move over with little change.
- Same addresses: `/en`, `/es`, `/de`, `/it`, `/ja`, `/zh`, each with `/privacy`, plus the resume, sitemap and robots. Unprefixed paths redirect as now.
- The sharing image becomes a still of the painting with the name.
- Lint stays ESLint, with the accessibility rules switched on. Unused plugins go. Vitest keeps the logic tests.
- Playwright is new: opening readable at phone, tablet and desktop sizes; every language loads without sideways scrolling; menu by keyboard; form success and failure with email faked; no engine download with reduced motion; the still stays when the engine fails.

## Security and privacy

- Contact form: origin check, type and length checks, header cleaning, rate limit and fail-closed sender all stay, with their tests.
- Content policy: scripts move from "any inline" to Astro's hashes. `wasm-unsafe-eval` is added because the engine is WebAssembly; it does not allow `eval` of JavaScript. Other security headers stay.
- Sentry is removed. The live site's error tunnel isn't there, so it appears never to have been switched on. Failures in the contact route go to Vercel's logs, without personal details.
- The language cookie keeps its name, so the privacy page stays accurate; its list of services is checked against what ships.
- Pictures are published without location data.

## Budgets

- Under 30 KB of compressed JavaScript before the painting (222 KB today).
- The painting loads after the words and never blocks them.
- Largest paint under 2 s on a throttled phone.

## Release

Work on a branch, with a Vercel preview for Zach to look at. `vercel.json` names Astro for that branch, so the live site is untouched
until merge. Going back is a revert. Merging and publishing wait for Zach.

## Left out on purpose

An automatic tour of places, the chosen place in the address, a slider for the time of day, a warning before leaving a half-written message, and dark mode.

## Left to the builder

Exact spacing, the paper's edge, crops, and the wording of small labels.
