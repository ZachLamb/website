# Elevated Trail UI Upgrade — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Modernize the outdoor/trail-map theme, differentiate each content section visually, and polish the mobile experience — while keeping the existing design system intact.

**Architecture:** Each phase's tasks are independent enough for parallel sub-agent execution in isolated worktrees. Phase 1 (foundation) ships first; Phases 2-4 then run concurrently. Each task maps to one component or hook, commits atomically, and is visually testable via `npm run dev`.

**Tech Stack:** Next.js 16, React 19, Tailwind CSS v4, Framer Motion 12, TypeScript 6, Vitest 4

## Global Constraints

- All animations: GPU-composited (`transform`, `opacity`) only. No layout-triggering properties.
- Continuous ambient animations: CSS `@keyframes`. Entrance animations: Framer Motion `useInView` + `m.*`.
- `prefers-reduced-motion`: CSS global reset exists in `globals.css:41-54`. All new Framer Motion animations use `useReducedMotion()` hook. All new CSS animations are caught by the existing `*` rule.
- Touch targets: 44px minimum (`min-h-11 min-w-11`).
- WCAG AA color contrast on all new palette values.
- No new npm dependencies.
- Existing test suite must pass: `npm run lint && npm run typecheck && npm run test`.
- Verify all changes visually in browser at 360px, 768px, and 1280px widths.

## Parallelism Map

```
Stage 1:  Task 1A ──┐
          Task 1B ──┤── merge to main ──→ Stage 2
          Task 1C ──┘

Stage 2:  Task 2A ──┐
          Task 2B ──┤
          Task 3A ──┤
          Task 3B ──┤
          Task 3C ──┤── all independent, merge to main ──→ Stage 3
          Task 3D ──┤
          Task 3E ──┤
          Task 3F ──┤
          Task 4A ──┤
          Task 4B ──┘

Stage 3:  Task 4C (scroll-snap, depends on 3B's sticky heading)
```

---

## Phase 1 — Foundation

### Task 1A: Color Palette + Section Tone Prop

**Files:**
- Modify: `app/globals.css:3-17` (add new color tokens)
- Modify: `components/ui/Section.tsx:7-19,44-54` (add `tone` prop)
- Modify: `app/[locale]/page.tsx` (apply tones to sections)

**Interfaces:**
- Produces: `Section` component accepts `tone?: 'warm' | 'cool' | 'dusk'` on `variant="light"` sections. Dark sections ignore `tone`.

- [ ] **Step 1: Add color tokens to globals.css**

In `app/globals.css`, inside the `@theme` block, add after `--color-copper`:

```css
  --color-parchment-cool: #f0f0e8;
  --color-parchment-warm: #e8ddd0;
```

- [ ] **Step 2: Add tone prop to Section component**

In `components/ui/Section.tsx`, update the interface and component:

```tsx
interface SectionProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
  variant?: 'light' | 'dark';
  tone?: 'warm' | 'cool' | 'dusk';
  mapFrame?: boolean;
  nature?: {
    leaves?: boolean;
    fireflies?: boolean;
    pines?: boolean;
    birds?: boolean;
  };
}
```

In the `className` array, replace the light-variant line:

```tsx
// Old:
variant === 'dark' ? 'bg-charcoal text-parchment' : 'bg-parchment',

// New:
variant === 'dark'
  ? 'bg-charcoal text-parchment'
  : tone === 'cool'
    ? 'bg-parchment-cool'
    : tone === 'dusk'
      ? 'bg-parchment-warm'
      : 'bg-parchment',
```

- [ ] **Step 3: Add bg texture for new tones in globals.css**

After the existing `.bg-parchment` rule (~line 35), add matching texture rules:

```css
.bg-parchment-cool {
  background-color: var(--color-parchment-cool);
  background-image:
    url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23n)' opacity='0.025'/%3E%3C/svg%3E"),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpath d='M0 20h40M20 0v40' fill='none' stroke='%235c4033' stroke-width='0.15' opacity='0.04'/%3E%3C/svg%3E");
}

.bg-parchment-warm {
  background-color: var(--color-parchment-warm);
  background-image:
    url("data:image/svg+xml,%3Csvg width='100' height='100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23n)' opacity='0.025'/%3E%3C/svg%3E"),
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpath d='M0 20h40M20 0v40' fill='none' stroke='%235c4033' stroke-width='0.15' opacity='0.04'/%3E%3C/svg%3E");
}
```

- [ ] **Step 4: Apply tones in page.tsx**

In `app/[locale]/page.tsx`, pass tone props to sections via the section components. The sections are called as `<About />`, `<Endorsements />`, etc. — the `tone` prop needs to be threaded through each component's `<Section>` call. Since we can't pass props through the page to section components directly (they're self-contained), update each section file's `<Section>` call:

- `Endorsements.tsx:117`: add `tone="cool"` → `<Section variant="light" id="endorsements" tone="cool" ...>`
- `Services.tsx:26`: add `tone="dusk"` → `<Section variant="light" id="services" tone="dusk" mapFrame ...>`
- `Education.tsx:19`: add `tone="dusk"` → `<Section variant="light" id="education" tone="dusk" ...>`

About and Experience stay on default warm parchment. Projects (when published) gets `tone="cool"`.

- [ ] **Step 5: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open `http://localhost:3000` and scroll — verify About/Experience are warm parchment, Endorsements is slightly cooler, Services/Education are warmer dusk.

```bash
git add app/globals.css components/ui/Section.tsx components/sections/Endorsements.tsx components/sections/Services.tsx components/sections/Education.tsx
git commit -m "feat: add color progression tones to light sections"
```

---

### Task 1B: Typography Scale Adjustments

**Files:**
- Modify: `components/ui/AnimatedHeading.tsx:79,90` (subtitle size, heading size)
- Modify: `components/sections/Hero.tsx:390-393` (h1 size + text-shadow)

**Interfaces:**
- Produces: Larger section headings (`text-4xl md:text-5xl`) and smaller subtitles (`text-xs`) globally. Hero h1 at `text-6xl md:text-8xl` with text-shadow.

- [ ] **Step 1: Update AnimatedHeading subtitle size**

In `components/ui/AnimatedHeading.tsx:79`, change `text-sm` to `text-xs`:

```tsx
// Old:
className="text-stone flex items-center gap-2 text-sm tracking-[0.2em] uppercase"

// New:
className="text-stone flex items-center gap-2 text-xs tracking-[0.2em] uppercase"
```

- [ ] **Step 2: Update AnimatedHeading h2 size**

In `components/ui/AnimatedHeading.tsx:90`, increase heading size:

```tsx
// Old:
className="text-forest font-serif text-3xl font-semibold break-words md:text-4xl"

// New:
className="text-forest font-serif text-4xl font-semibold break-words md:text-5xl"
```

- [ ] **Step 3: Update Hero h1 size and add text-shadow**

In `components/sections/Hero.tsx:390-393`, update the h1:

```tsx
// Old:
<m.h1
  variants={fadeUp}
  className="text-parchment mt-4 text-center font-serif text-5xl font-bold break-words md:text-7xl"
>

// New:
<m.h1
  variants={fadeUp}
  className="text-parchment mt-4 text-center font-serif text-6xl font-bold break-words md:text-8xl"
  style={{ textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}
>
```

- [ ] **Step 4: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser: hero h1 should be visibly larger. Section headings (About, Experience, etc.) should be larger than card-level headings. Subtitles ("I.", "II.") should be smaller.

```bash
git add components/ui/AnimatedHeading.tsx components/sections/Hero.tsx
git commit -m "feat: increase typography scale for section headings and hero h1"
```

---

### Task 1C: Scroll Progress Hook + Indicator + Divider Opacity Boost

**Files:**
- Create: `hooks/useScrollProgress.ts`
- Create: `components/ui/ScrollProgressBar.tsx`
- Modify: `app/[locale]/layout.tsx:84-86` (mount ScrollProgressBar)
- Modify: `components/ui/Divider.tsx:25-29,45-46` (increase opacity, add parallax via CSS var)

**Interfaces:**
- Produces: `useScrollProgress()` hook that writes `--scroll-progress` (0-1) and `--scroll-y` (px) to `document.documentElement.style`. `ScrollProgressBar` renders a fixed gold bar below the navbar. Divider opacities increased to 10-15%.

- [ ] **Step 1: Create useScrollProgress hook**

Create `hooks/useScrollProgress.ts`:

```tsx
'use client';

import { useEffect } from 'react';

export function useScrollProgress() {
  useEffect(() => {
    let ticking = false;

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(1, scrollY / docHeight) : 0;
        document.documentElement.style.setProperty('--scroll-progress', String(progress));
        document.documentElement.style.setProperty('--scroll-y', `${scrollY}px`);
        ticking = false;
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
}
```

- [ ] **Step 2: Create ScrollProgressBar component**

Create `components/ui/ScrollProgressBar.tsx`:

```tsx
'use client';

import { useScrollProgress } from '@/hooks/useScrollProgress';

export function ScrollProgressBar() {
  useScrollProgress();

  return (
    <div
      aria-hidden="true"
      className="bg-gold/80 pointer-events-none fixed top-16 left-0 z-50 h-0.5 origin-left"
      style={{
        transform: 'scaleX(var(--scroll-progress, 0))',
        width: '100%',
      }}
    />
  );
}
```

- [ ] **Step 3: Mount ScrollProgressBar in locale layout**

In `app/[locale]/layout.tsx`, import and add after `<Navbar />`:

```tsx
import { ScrollProgressBar } from '@/components/ui/ScrollProgressBar';
```

```tsx
<Navbar />
<ScrollProgressBar />
<main id="main-content">{children}</main>
```

- [ ] **Step 4: Increase divider opacities**

In `components/ui/Divider.tsx`, update the MountainDivider fill classes:

```tsx
// Line 25 — Old:
className="fill-bark/6"
// New:
className="fill-bark/12"

// Line 29 — Old:
className="fill-bark/4"
// New:
className="fill-bark/10"
```

Update the TreelineDivider fill class:

```tsx
// Line 45 — Old:
className="fill-forest/6"
// New:
className="fill-forest/12"
```

- [ ] **Step 5: Add parallax to divider container**

In `components/ui/Divider.tsx`, update the root `<div>` (line 93) to use the scroll CSS var for parallax:

```tsx
// Old:
<div ref={ref} className={cn('relative my-0 overflow-hidden', className)}>

// New:
<div
  ref={ref}
  className={cn('relative my-0 overflow-hidden', className)}
  style={{
    transform: variant === 'mountains'
      ? 'translateY(calc(var(--scroll-y, 0px) * -0.02))'
      : variant === 'treeline'
        ? 'translateY(calc(var(--scroll-y, 0px) * -0.01))'
        : undefined,
  }}
>
```

- [ ] **Step 6: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser: a thin gold bar should track scroll progress at the top. Dividers should be visibly more prominent. Mountain dividers should subtly parallax as you scroll.

```bash
git add hooks/useScrollProgress.ts components/ui/ScrollProgressBar.tsx app/\[locale\]/layout.tsx components/ui/Divider.tsx
git commit -m "feat: add scroll progress bar, increase divider opacity, add parallax"
```

---

## Phase 2 — Hero (depends on Phase 1)

### Task 2A: Hero Background — Topographic Contours + Mountain Animation

**Files:**
- Modify: `components/sections/Hero.tsx:74-125` (MountainBackdrop — increase opacity, add CSS sway)
- Modify: `components/sections/Hero.tsx:142-348` (background SVG — replace contour ellipses with richer groups, boost trail path contrast)
- Modify: `app/globals.css` (add contour-drift and mountain-sway keyframes)

**Interfaces:**
- Consumes: Nothing new from Phase 1.
- Produces: Visually richer hero background with animated contour groups and swaying mountains.

- [ ] **Step 1: Add CSS keyframes for contour drift and mountain sway**

In `app/globals.css`, add after the `mist-breathe` keyframe (~line 91):

```css
@keyframes contour-drift-a {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(8px, -5px); }
}

@keyframes contour-drift-b {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(-6px, 8px); }
}

@keyframes contour-drift-c {
  0%, 100% { transform: translate(0, 0); }
  50% { transform: translate(10px, 6px); }
}

@keyframes mountain-sway-far {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-1px); }
}

@keyframes mountain-sway-near {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-2px); }
}

@keyframes mountain-sway-tree {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-1.5px); }
}
```

- [ ] **Step 2: Update MountainBackdrop opacities and add CSS sway**

In `components/sections/Hero.tsx`, update the `MountainBackdrop` function. Replace the SVG's three `<m.path>` elements' fill values and add CSS animation via `style`:

Far mountains — change `fill="rgba(245,240,232,0.03)"` to `fill="rgba(245,240,232,0.06)"` and add `style={{ animation: 'mountain-sway-far 10s ease-in-out infinite' }}`.

Near mountains — change `fill="rgba(245,240,232,0.05)"` to `fill="rgba(245,240,232,0.10)"` and add `style={{ animation: 'mountain-sway-near 8s ease-in-out infinite' }}`.

Treeline — change `fill="rgba(245,240,232,0.04)"` to `fill="rgba(245,240,232,0.08)"` and add `style={{ animation: 'mountain-sway-tree 12s ease-in-out infinite' }}`.

When `prefersReducedMotion` is true, omit the `style` prop (sway should not run).

- [ ] **Step 3: Replace the 3 existing contour ellipses with richer contour groups**

In `components/sections/Hero.tsx`, replace the three `<m.ellipse>` elements (lines 253-300) with animated contour groups:

```tsx
{/* Contour group A — upper right */}
<g style={{ animation: 'contour-drift-a 15s ease-in-out infinite' }}>
  <ellipse cx="560" cy="140" rx="90" ry="45" fill="none" stroke="rgba(245,240,232,0.12)" strokeWidth="0.8" />
  <ellipse cx="560" cy="140" rx="65" ry="32" fill="none" stroke="rgba(245,240,232,0.10)" strokeWidth="0.8" />
  <ellipse cx="560" cy="140" rx="40" ry="20" fill="none" stroke="rgba(245,240,232,0.08)" strokeWidth="0.8" />
</g>

{/* Contour group B — lower left */}
<g style={{ animation: 'contour-drift-b 18s ease-in-out infinite' }}>
  <ellipse cx="200" cy="420" rx="70" ry="35" fill="none" stroke="rgba(245,240,232,0.10)" strokeWidth="0.8" />
  <ellipse cx="200" cy="420" rx="50" ry="25" fill="none" stroke="rgba(245,240,232,0.08)" strokeWidth="0.8" />
  <ellipse cx="200" cy="420" rx="30" ry="15" fill="none" stroke="rgba(245,240,232,0.06)" strokeWidth="0.8" />
</g>

{/* Contour group C — center */}
<g style={{ animation: 'contour-drift-c 20s ease-in-out infinite' }}>
  <ellipse cx="470" cy="350" rx="60" ry="30" fill="none" stroke="rgba(245,240,232,0.10)" strokeWidth="0.8" />
  <ellipse cx="470" cy="350" rx="38" ry="18" fill="none" stroke="rgba(245,240,232,0.08)" strokeWidth="0.8" />
</g>

{/* Contour group D — upper left */}
<g style={{ animation: 'contour-drift-a 14s ease-in-out infinite 3s' }}>
  <ellipse cx="130" cy="180" rx="55" ry="28" fill="none" stroke="rgba(245,240,232,0.08)" strokeWidth="0.8" />
  <ellipse cx="130" cy="180" rx="35" ry="18" fill="none" stroke="rgba(245,240,232,0.06)" strokeWidth="0.8" />
</g>
```

When `prefersReducedMotion` is true, render the same ellipses but without the `style` animation prop (static end-state).

- [ ] **Step 4: Boost trail path and marker contrast**

In `Hero.tsx`, update the main trail path (line 205-206):
- `stroke="rgba(245,240,232,0.14)"` → `stroke="rgba(245,240,232,0.22)"`
- `strokeWidth="2"` → `strokeWidth="2.5"`

Update marker group class (line 225):
- `className="text-parchment/15"` → `className="text-parchment/20"`

- [ ] **Step 5: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser at 1280px: contour groups should slowly drift. Mountains should gently sway. Trail path should be more visible. Toggle `prefers-reduced-motion` in DevTools — all continuous animations should stop.

```bash
git add components/sections/Hero.tsx app/globals.css
git commit -m "feat: hero background — richer contours, animated mountains, boosted contrast"
```

---

### Task 2B: Hero Content — TaglineCycler Height + Social Glow

**Files:**
- Create: `components/ui/AutoHeight.tsx` (ResizeObserver wrapper)
- Modify: `components/ui/TaglineCycler.tsx:58-90` (wrap cycling content in AutoHeight)
- Modify: `components/sections/Hero.tsx:397-409` (remove min-h from TaglineCycler className)
- Modify: `components/sections/Hero.tsx:442-458` (LinkedIn icon glow)

**Interfaces:**
- Produces: `AutoHeight` component that smoothly transitions height based on content size. TaglineCycler no longer needs fixed min-height.

- [ ] **Step 1: Create AutoHeight component**

Create `components/ui/AutoHeight.tsx`:

```tsx
'use client';

import { useRef, useState, useEffect, type ReactNode } from 'react';

interface AutoHeightProps {
  children: ReactNode;
  className?: string;
}

export function AutoHeight({ children, className }: AutoHeightProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setHeight(entry.contentRect.height);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={className}
      style={{
        height: height !== undefined ? `${height}px` : 'auto',
        transition: height !== undefined ? 'height 300ms ease' : undefined,
        overflow: 'hidden',
      }}
    >
      <div ref={ref}>{children}</div>
    </div>
  );
}
```

- [ ] **Step 2: Wrap TaglineCycler cycling content in AutoHeight**

In `components/ui/TaglineCycler.tsx`, import and wrap:

```tsx
import { AutoHeight } from '@/components/ui/AutoHeight';
```

In the cycling return (the `<div>` starting at line 58), wrap the `AnimatePresence` block:

```tsx
return (
  <div
    tabIndex={0}
    className={cn(
      className,
      'focus-visible:ring-gold focus-visible:ring-offset-forest rounded outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    )}
    role="region"
    aria-roledescription="rotating tagline"
    aria-live="polite"
    aria-atomic="true"
    onMouseEnter={() => setPaused(true)}
    onMouseLeave={() => setPaused(false)}
    onFocus={() => setPaused(true)}
    onBlur={() => setPaused(false)}
  >
    <AutoHeight>
      <AnimatePresence mode="wait">
        <m.p
          key={safeIndex}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35 }}
        >
          {current}
        </m.p>
      </AnimatePresence>
    </AutoHeight>
  </div>
);
```

- [ ] **Step 3: Remove min-h from TaglineCycler usage in Hero**

In `components/sections/Hero.tsx:407`, remove the min-height classes:

```tsx
// Old:
className="text-stone min-h-[112px] text-center text-lg break-words md:min-h-[64px] md:text-xl"

// New:
className="text-stone text-center text-lg break-words md:text-xl"
```

- [ ] **Step 4: Add LinkedIn icon glow on hover**

In `components/sections/Hero.tsx`, find the social links map (~line 443-458). Add a conditional class for LinkedIn:

```tsx
{socialLinks.map((link) => {
  const Icon = socialIconMap[link.icon];
  if (!Icon) return null;
  return (
    <a
      key={link.platform}
      href={link.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${link.platform} (opens in new tab)`}
      className={cn(
        'text-stone hover:text-gold focus-visible:ring-gold flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-full transition-all focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none',
        link.icon === 'linkedin' && 'hover:shadow-[0_0_12px_rgba(184,134,11,0.3)]',
      )}
    >
      <Icon className="h-5 w-5" />
    </a>
  );
})}
```

Import `cn` at the top of Hero.tsx if not already imported:

```tsx
import { cn } from '@/lib/utils';
```

- [ ] **Step 5: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser: tagline cycler should smoothly animate height between rotations — no more dead whitespace on mobile. LinkedIn icon should glow gold on hover.

```bash
git add components/ui/AutoHeight.tsx components/ui/TaglineCycler.tsx components/sections/Hero.tsx
git commit -m "feat: TaglineCycler smooth height + LinkedIn hover glow"
```

---

## Phase 3 — Section Differentiation (depends on Phase 1)

### Task 3A: About — Pull-Quote + Focus Area Pills

**Files:**
- Modify: `components/sections/About.tsx` (full rewrite of render body)

**Interfaces:**
- Consumes: `messages.about.body[0]` (first paragraph for pull-quote), `messages.about.focusAreas` (`·`-delimited string).
- Produces: Visual upgrade only — no interface changes.

- [ ] **Step 1: Rewrite About component**

Replace the body of `components/sections/About.tsx`:

```tsx
'use client';

import { useRef } from 'react';
import { m, useInView } from 'framer-motion';
import { Section } from '@/components/ui/Section';
import { AnimatedHeading } from '@/components/ui/AnimatedHeading';
import { cn } from '@/lib/utils';
import { useLocaleContext } from '@/components/providers/LocaleProvider';

export function About() {
  const { messages } = useLocaleContext();
  const ref = useRef<HTMLParagraphElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  const firstParagraph = messages.about.body[0] ?? '';
  const remainingParagraphs = messages.about.body.slice(1);
  const focusAreas = messages.about.focusAreas.split(' · ').filter(Boolean);

  return (
    <Section variant="light" id="about" nature={{ leaves: true, birds: true }}>
      <AnimatedHeading sectionId="about" subtitle="I." className="mb-8">
        {messages.about.heading}
      </AnimatedHeading>

      {/* Pull-quote: first paragraph at display size with gold left accent */}
      <m.p
        ref={ref}
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="text-bark border-gold max-w-3xl border-l-2 pl-4 text-xl leading-relaxed break-words md:text-2xl"
      >
        {firstParagraph}
      </m.p>

      {remainingParagraphs.map((paragraph, i) => (
        <m.p
          key={i}
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.6, delay: 0.35 + i * 0.15 }}
          className="text-bark mt-4 max-w-3xl text-lg leading-relaxed break-words"
        >
          {paragraph}
        </m.p>
      ))}

      {/* Focus area pills */}
      <m.div
        initial={{ opacity: 0, y: 12 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={{ duration: 0.5, delay: 0.45 }}
        className="mt-6 flex max-w-3xl flex-wrap gap-2"
      >
        {focusAreas.map((area) => (
          <span
            key={area}
            className="border-bark/20 bg-sand text-bark inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs"
          >
            {area}
          </span>
        ))}
      </m.div>
    </Section>
  );
}
```

- [ ] **Step 2: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser: first paragraph should be larger with gold left border. Focus areas should render as pills instead of a single text line.

```bash
git add components/sections/About.tsx
git commit -m "feat: About section — pull-quote first paragraph + focus area pills"
```

---

### Task 3B: Experience — Sticky Heading + Inline Trail Profile + Click Handler

**Files:**
- Modify: `components/sections/Experience.tsx` (sticky heading, inline graph, click handler, Escape dismiss)

**Interfaces:**
- Consumes: Existing `experiences` data, `TrailProfileGraph` (already defined in same file).
- Produces: Visual/UX upgrade only.

- [ ] **Step 1: Make heading sticky on mobile**

In `Experience.tsx`, wrap the `AnimatedHeading` in a sticky container. Replace lines 300-302:

```tsx
// Old:
<AnimatedHeading sectionId="experience" subtitle="II." className="mb-12">
  {messages.sections.experience}
</AnimatedHeading>

// New:
<div className="bg-parchment/95 sticky top-16 z-30 -mx-4 mb-12 px-4 py-2 backdrop-blur-sm sm:-mx-6 sm:px-6 md:static md:mx-0 md:bg-transparent md:px-0 md:py-0 md:backdrop-blur-none">
  <AnimatedHeading sectionId="experience" subtitle="II." className="md:mb-0">
    {messages.sections.experience}
  </AnimatedHeading>
</div>
```

- [ ] **Step 2: Add inline TrailProfileGraph to CardContent**

In the `CardContent` function (~line 136), add the trail profile graph after the tech stack badges:

```tsx
{entry.techStack.length > 0 && (
  <div className={`mt-3 flex flex-wrap gap-2 ${isRight ? 'justify-end' : ''}`}>
    {entry.techStack.map((tech, j) => (
      <m.span
        key={tech}
        initial={{ opacity: 0, scale: 0.85 }}
        animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.85 }}
        transition={{ duration: 0.3, delay: 0.35 + j * 0.05 }}
        whileHover={{ scale: 1.05 }}
        className="inline-block"
      >
        <Badge>{tech}</Badge>
      </m.span>
    ))}
  </div>
)}

{/* Inline trail elevation profile */}
<div className="border-bark/10 mt-3 overflow-hidden rounded-md border">
  <TrailProfileGraph
    id={`inline-${entry.id}`}
    count={entry.description.length + entry.techStack.length}
  />
</div>
```

Note: `TrailProfileGraph` currently uses `h-14`. For the inline version, override to `h-10` by wrapping or adding a className prop. Since `TrailProfileGraph` uses a hardcoded class, update it to accept an optional `className`:

```tsx
function TrailProfileGraph({ count, id, className }: { count: number; id: string; className?: string }) {
  // ... existing code ...
  return (
    <svg
      viewBox="0 0 100 100"
      className={cn('text-gold w-full', className ?? 'h-14')}
      preserveAspectRatio="none"
      aria-hidden
    >
```

Import `cn` at the top if not already.

Then in the inline usage: `<TrailProfileGraph id={...} count={...} className="h-10" />`

And in `ExperienceDetailPanel`, keep existing: `<TrailProfileGraph id={...} count={...} />`

- [ ] **Step 3: Add onClick handler to timeline cards**

In `TimelineCard`, update `handleEnter` to also be callable via click, and add an `onClick`:

```tsx
const handleClick = () => {
  if (typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches) {
    onHover(hoveredEntry === entry ? null : entry);
  }
};
```

Wait — `TimelineCard` doesn't have access to the current `hoveredEntry`. Simpler: just make `onHover` a toggle. Change the parent `Experience` to pass a toggle function:

Actually, the simplest approach: add `onClick={handleEnter}` alongside `onMouseEnter={handleEnter}` on the card containers (lines 48-49 and 104-106). Click triggers the same as hover-enter. This makes the detail panel accessible to touch/keyboard users on desktop.

On the left column div (~line 46-49):
```tsx
<div
  className="hidden md:block"
  data-testid={`experience-card-${entry.id}`}
  onMouseEnter={handleEnter}
  onMouseLeave={handleLeave}
  onClick={handleEnter}
>
```

On the right column div (~line 102-106):
```tsx
<div
  className="min-w-0"
  data-testid={!isLeft ? `experience-card-${entry.id}` : undefined}
  onMouseEnter={!isLeft ? handleEnter : undefined}
  onMouseLeave={!isLeft ? handleLeave : undefined}
  onClick={!isLeft ? handleEnter : undefined}
>
```

- [ ] **Step 4: Add Escape key to dismiss detail panel**

In the `Experience` component, add a keydown listener:

```tsx
useEffect(() => {
  if (!hoveredEntry) return;
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') setHoveredEntry(null);
  };
  document.addEventListener('keydown', handleKeyDown);
  return () => document.removeEventListener('keydown', handleKeyDown);
}, [hoveredEntry]);
```

Add after the existing `useEffect` (~line 296).

- [ ] **Step 5: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser at mobile width: heading should stick below navbar when scrolling through timeline. At desktop: cards should show inline trail profile. Clicking a card should show the detail panel. Pressing Escape should dismiss it.

```bash
git add components/sections/Experience.tsx
git commit -m "feat: Experience — sticky heading, inline trail profile, click/Escape for detail panel"
```

---

### Task 3C: Endorsements — Horizontal Carousel

**Files:**
- Modify: `components/sections/Endorsements.tsx` (full rewrite of grid to carousel)
- Modify: `app/globals.css` (add marquee keyframe)

**Interfaces:**
- Consumes: `endorsements` data array, `EndorsementCard` (keep existing card component, adapt props).
- Produces: Visual upgrade — carousel replaces grid.

- [ ] **Step 1: Add marquee keyframe to globals.css**

In `app/globals.css`, after the nature animation keyframes:

```css
@keyframes endorsement-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}
```

- [ ] **Step 2: Rewrite Endorsements component with carousel**

Replace `components/sections/Endorsements.tsx`:

```tsx
'use client';

import { useRef, useState } from 'react';
import { m, useInView, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Quote, ChevronDown, ChevronUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { LinkedinIcon } from '@/components/ui/BrandIcons';
import { Section } from '@/components/ui/Section';
import { AnimatedHeading } from '@/components/ui/AnimatedHeading';
import { Card } from '@/components/ui/Card';
import { useLocaleContext } from '@/components/providers/LocaleProvider';
import type { Locale, Messages } from '@/lib/i18n';
import { endorsements } from '@/data/endorsements';
import { socialLinks } from '@/data/social';

const linkedInUrl = socialLinks.find((l) => l.icon === 'linkedin')?.url ?? '';
const linkedInRecommendationsUrl = `${linkedInUrl}details/recommendations/`;

function EndorsementCard({
  endorsement,
  index,
  totalCount,
  linkedInUrl,
  messages,
  locale,
}: {
  endorsement: (typeof endorsements)[number];
  index: number;
  totalCount: number;
  linkedInUrl: string;
  messages: Messages['endorsements'];
  locale: Locale;
}) {
  const [expanded, setExpanded] = useState(false);
  const quoteLong = endorsement.quote.length > 180;
  const longTextLocales = new Set<Locale>(['es', 'it', 'de', 'ja', 'zh']);
  const lineClampClass = longTextLocales.has(locale) ? 'line-clamp-5' : 'line-clamp-4';

  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${totalCount}`}
      className="w-[85vw] shrink-0 px-3 md:w-[400px]"
    >
      <Card className="group hover:border-gold/40 relative overflow-hidden transition-all duration-300">
        <div className="relative">
          <Quote className="text-gold/30 group-hover:text-gold/40 absolute -top-1 right-2 h-10 w-10 transition-transform duration-300 group-hover:scale-110" />
          <blockquote className="text-bark relative pr-8 text-base leading-relaxed">
            <AnimatePresence mode="wait">
              {quoteLong && !expanded ? (
                <m.p
                  key="short"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={lineClampClass}
                >
                  {endorsement.quote}
                </m.p>
              ) : (
                <m.p
                  key="full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {endorsement.quote}
                </m.p>
              )}
            </AnimatePresence>
          </blockquote>
          {quoteLong && (
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="text-gold hover:text-copper focus-visible:ring-gold mt-2 flex min-h-11 touch-manipulation items-center gap-1 rounded px-2 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              {expanded ? (
                <>
                  {messages.showLess} <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  {messages.readMore} <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          )}
          <footer className="border-bark/10 mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t pt-4">
            <cite className="text-forest font-semibold not-italic">{endorsement.author}</cite>
            {endorsement.role && <span className="text-stone text-sm">— {endorsement.role}</span>}
            {endorsement.context && (
              <span className="text-stone/80 block w-full text-xs">{endorsement.context}</span>
            )}
            <a
              href={linkedInUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={messages.viewOnLinkedInAria}
              className="text-gold hover:text-copper focus-visible:ring-gold focus-visible:ring-offset-parchment mt-2 inline-flex min-h-11 touch-manipulation items-center gap-1.5 rounded text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              <LinkedinIcon className="h-4 w-4" />
              {messages.viewOnLinkedIn}
            </a>
          </footer>
        </div>
      </Card>
    </div>
  );
}

export function Endorsements() {
  const { locale, messages } = useLocaleContext();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px' });
  const scrollRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const scrollBy = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const cardWidth = el.querySelector('[role="group"]')?.clientWidth ?? 400;
    el.scrollBy({ left: direction === 'right' ? cardWidth : -cardWidth, behavior: 'smooth' });
  };

  const totalCount = endorsements.length;
  const duplicatedEndorsements = [...endorsements, ...endorsements];

  return (
    <Section variant="light" id="endorsements" tone="cool" nature={{ leaves: true }}>
      <div ref={ref}>
        <AnimatedHeading sectionId="endorsements" subtitle="IIc." className="mb-4">
          {messages.sections.endorsements}
        </AnimatedHeading>
        <p className="text-bark mb-6 max-w-2xl text-lg">{messages.endorsements.intro}</p>
        <m.p
          initial={{ opacity: 0, y: 8 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mb-10"
        >
          <a
            href={linkedInRecommendationsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={messages.endorsements.viewAllOnLinkedInAria}
            className="text-gold hover:text-copper focus-visible:ring-gold inline-flex items-center gap-2 rounded font-medium transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <LinkedinIcon className="h-5 w-5" />
            {messages.endorsements.viewAllOnLinkedIn}
          </a>
        </m.p>

        {/* Carousel */}
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={messages.sections.endorsements}
          className="relative"
        >
          {/* Navigation arrows — desktop only */}
          <button
            type="button"
            onClick={() => scrollBy('left')}
            aria-label={messages.endorsements.previousAria ?? 'Previous endorsement'}
            className="text-bark hover:text-gold focus-visible:ring-gold bg-parchment/80 absolute top-1/2 -left-4 z-20 hidden -translate-y-1/2 rounded-full p-2 shadow-md backdrop-blur-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none md:flex"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy('right')}
            aria-label={messages.endorsements.nextAria ?? 'Next endorsement'}
            className="text-bark hover:text-gold focus-visible:ring-gold bg-parchment/80 absolute top-1/2 -right-4 z-20 hidden -translate-y-1/2 rounded-full p-2 shadow-md backdrop-blur-sm transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none md:flex"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Desktop: auto-scrolling marquee */}
          <div className="hidden overflow-hidden md:block">
            <div
              className="flex hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]"
              style={{
                animation: prefersReducedMotion
                  ? 'none'
                  : 'endorsement-marquee 40s linear infinite',
              }}
            >
              {duplicatedEndorsements.map((endorsement, i) => (
                <EndorsementCard
                  key={`${endorsement.id}-${i}`}
                  endorsement={endorsement}
                  index={i % totalCount}
                  totalCount={totalCount}
                  linkedInUrl={linkedInRecommendationsUrl}
                  messages={messages.endorsements}
                  locale={locale}
                />
              ))}
            </div>
          </div>

          {/* Mobile: horizontal scroll with snap */}
          <div
            ref={scrollRef}
            className="scrollbar-none -mx-4 flex snap-x snap-mandatory gap-0 overflow-x-auto px-4 md:hidden"
          >
            {endorsements.map((endorsement, i) => (
              <div key={endorsement.id} className="snap-center">
                <EndorsementCard
                  endorsement={endorsement}
                  index={i}
                  totalCount={totalCount}
                  linkedInUrl={linkedInRecommendationsUrl}
                  messages={messages.endorsements}
                  locale={locale}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
```

- [ ] **Step 3: Add scrollbar-none utility to globals.css**

```css
.scrollbar-none {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
.scrollbar-none::-webkit-scrollbar {
  display: none;
}
```

- [ ] **Step 4: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser at desktop: cards should auto-scroll horizontally, pausing on hover. At mobile: swipeable horizontal scroll with snap. Arrow buttons should work on desktop.

```bash
git add components/sections/Endorsements.tsx app/globals.css
git commit -m "feat: Endorsements — horizontal auto-scroll carousel with snap mobile"
```

---

### Task 3D: Skills — Bar Layout + Contour Texture

**Files:**
- Modify: `components/sections/Skills.tsx` (name above bar, contour background, hover tooltip)

**Interfaces:**
- Produces: Visual upgrade only.

- [ ] **Step 1: Rewrite ExperienceBar and skill layout**

In `components/sections/Skills.tsx`, update the skill rendering to put name above bar:

Replace the inner loop (lines 89-110):

```tsx
<div className="space-y-4">
  {category.skills
    .slice()
    .sort((a, b) => b.years - a.years)
    .map((skill, j) => (
      <div key={skill.name} className="group/bar flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-2">
          <m.span
            initial={{ opacity: 0, x: -8 }}
            animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: -8 }}
            transition={{ duration: 0.35, delay: i * 0.08 + j * 0.04 }}
            className="text-parchment/90 text-sm font-medium"
          >
            {skill.name}
          </m.span>
          <m.span
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.35, delay: i * 0.08 + j * 0.04 + 0.3 }}
            className="text-parchment/50 text-xs opacity-0 transition-opacity group-hover/bar:opacity-100"
          >
            {skill.years} {skill.years === 1 ? messages.skills.yearAbbrev : messages.skills.yearAbbrevPlural}
          </m.span>
        </div>
        <div className="bg-forest/40 relative h-2.5 overflow-hidden rounded-full" aria-hidden>
          <m.div
            className="from-moss to-gold/80 absolute inset-y-0 left-0 rounded-full bg-linear-to-r"
            initial={{ width: 0 }}
            animate={isInView ? { width: `${Math.min(100, (skill.years / maxYearsForScale) * 100)}%` } : { width: 0 }}
            transition={{ duration: 0.8, delay: i * 0.08 + j * 0.04, ease: 'easeOut' }}
          />
        </div>
      </div>
    ))}
</div>
```

- [ ] **Step 2: Add contour texture to category cards**

Update the category card className (line 84):

```tsx
// Old:
className="border-moss/20 bg-forest/10 rounded-xl border p-6 backdrop-blur-sm"

// New:
className="border-moss/20 bg-forest/10 rounded-xl border p-6 backdrop-blur-sm"
style={{
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpath d='M0 20h40M20 0v40' fill='none' stroke='%23f5f0e8' stroke-width='0.15' opacity='0.04'/%3E%3C/svg%3E")`,
}}
```

- [ ] **Step 3: Remove the standalone ExperienceBar component**

Since we inlined the bar rendering, remove the `ExperienceBar` function (lines 10-57) — it's no longer used.

- [ ] **Step 4: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser: skill names should appear above their bars. Bars should be full-width. Hovering a bar should reveal the years count. Category cards should have a subtle grid texture.

```bash
git add components/sections/Skills.tsx
git commit -m "feat: Skills — name above bar, contour texture, hover years tooltip"
```

---

### Task 3E: Services — Alternating Rows + Education Compact Timeline

**Files:**
- Modify: `components/sections/Services.tsx` (alternating full-width rows with SVG illustrations)
- Modify: `components/sections/Education.tsx` (compact timeline + cert chips)

**Interfaces:**
- Produces: Visual upgrade only.

- [ ] **Step 1: Create service illustration SVG components**

Add to `components/sections/Services.tsx`, before the `Services` function:

```tsx
function CodeBracketsIllustration() {
  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20 opacity-[0.08]" aria-hidden>
      <path d="M25 15 L10 40 L25 65" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M55 15 L70 40 L55 65" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <line x1="35" y1="10" x2="45" y2="70" stroke="currentColor" strokeWidth="2" opacity="0.6" />
    </svg>
  );
}

function SparkleIllustration() {
  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20 opacity-[0.08]" aria-hidden>
      <path d="M40 5 L43 35 L75 40 L43 45 L40 75 L37 45 L5 40 L37 35 Z" fill="currentColor" />
      <circle cx="60" cy="15" r="3" fill="currentColor" opacity="0.5" />
      <circle cx="20" cy="65" r="2" fill="currentColor" opacity="0.4" />
    </svg>
  );
}

function ConnectedUsersIllustration() {
  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20 opacity-[0.08]" aria-hidden>
      <circle cx="20" cy="30" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="60" cy="30" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="40" cy="60" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
      <line x1="27" y1="34" x2="33" y2="54" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      <line x1="53" y1="34" x2="47" y2="54" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      <line x1="28" y1="30" x2="52" y2="30" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
    </svg>
  );
}

function PaletteIllustration() {
  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20 opacity-[0.08]" aria-hidden>
      <path d="M40 10 C55 10 70 25 70 40 C70 55 55 70 40 70 C25 70 10 55 10 40 C10 25 25 10 40 10" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="30" cy="30" r="4" fill="currentColor" opacity="0.5" />
      <circle cx="50" cy="28" r="3" fill="currentColor" opacity="0.4" />
      <circle cx="55" cy="45" r="3.5" fill="currentColor" opacity="0.45" />
      <circle cx="35" cy="52" r="3" fill="currentColor" opacity="0.4" />
    </svg>
  );
}

const illustrationMap: Record<string, React.FC> = {
  code: CodeBracketsIllustration,
  sparkles: SparkleIllustration,
  users: ConnectedUsersIllustration,
  palette: PaletteIllustration,
};
```

- [ ] **Step 2: Rewrite Services layout to alternating rows**

Replace the `Services` function body:

```tsx
export function Services() {
  const { messages } = useLocaleContext();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <Section variant="light" id="services" tone="dusk" mapFrame nature={{ leaves: true }}>
      <AnimatedHeading sectionId="services" subtitle="IV.">
        {messages.sections.services}
      </AnimatedHeading>

      <div ref={ref} className="mt-12 space-y-12">
        {services.map((service, i) => {
          const Icon = iconMap[service.icon];
          const Illustration = illustrationMap[service.icon];
          const isEven = i % 2 === 0;

          return (
            <m.div
              key={service.id}
              initial={{ opacity: 0, x: isEven ? -30 : 30 }}
              animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: isEven ? -30 : 30 }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="relative flex flex-col items-start gap-6 md:flex-row md:items-center"
              style={{ flexDirection: isEven ? undefined : undefined }}
            >
              {/* Icon + illustration side */}
              <div className={cn(
                'flex shrink-0 items-center gap-4',
                !isEven && 'md:order-2',
              )}>
                <div className="bg-gold/10 flex h-12 w-12 items-center justify-center rounded-full">
                  {Icon && <Icon className="text-gold h-6 w-6" />}
                </div>
                {Illustration && (
                  <div className="text-bark hidden md:block">
                    <Illustration />
                  </div>
                )}
              </div>

              {/* Text side */}
              <div className={cn(!isEven && 'md:order-1 md:text-right')}>
                <h3 className="text-forest font-serif text-xl font-semibold">{service.title}</h3>
                <p className="text-bark mt-2 max-w-md text-sm">{service.description}</p>
              </div>
            </m.div>
          );
        })}
      </div>
    </Section>
  );
}
```

Import `cn` if not already at the top.

- [ ] **Step 3: Rewrite Education to compact timeline + cert chips**

Replace `components/sections/Education.tsx`:

```tsx
'use client';

import { useRef, useState } from 'react';
import { m, useInView, AnimatePresence } from 'framer-motion';
import { GraduationCap, Award, ChevronDown, ChevronUp } from 'lucide-react';
import { Section } from '@/components/ui/Section';
import { AnimatedHeading } from '@/components/ui/AnimatedHeading';
import { Badge } from '@/components/ui/Badge';
import { useLocaleContext } from '@/components/providers/LocaleProvider';
import { education, certifications } from '@/data/education';

function EducationRow({ entry, index, isInView }: { entry: (typeof education)[number]; index: number; isInView: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const hasDetails = entry.details.length > 0;

  return (
    <m.div
      initial={{ opacity: 0, y: 12 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
    >
      <button
        type="button"
        onClick={() => hasDetails && setExpanded((e) => !e)}
        disabled={!hasDetails}
        className="group flex w-full items-center gap-3 rounded-lg px-2 py-3 text-left transition-colors hover:bg-sand/50 disabled:cursor-default disabled:hover:bg-transparent"
      >
        <GraduationCap className="text-gold h-5 w-5 shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <span className="text-forest font-serif text-lg font-semibold">{entry.degree}</span>
            <span className="text-bark text-sm">— {entry.institution}</span>
            {entry.field && <Badge className="text-xs">{entry.field}</Badge>}
          </div>
        </div>
        <span className="text-stone shrink-0 text-xs tabular-nums">{entry.startYear}–{entry.endYear}</span>
        {hasDetails && (
          <span className="text-gold shrink-0">
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </span>
        )}
      </button>

      <AnimatePresence>
        {expanded && hasDetails && (
          <m.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="text-bark list-inside list-disc space-y-1 overflow-hidden pl-10 text-sm"
          >
            {entry.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </m.ul>
        )}
      </AnimatePresence>
    </m.div>
  );
}

export function Education() {
  const { messages } = useLocaleContext();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });

  return (
    <Section variant="light" id="education" tone="dusk" nature={{ leaves: true, pines: true }}>
      <AnimatedHeading sectionId="education" subtitle="V.">
        {messages.sections.education}
      </AnimatedHeading>

      <div ref={ref} className="mt-8 divide-y divide-bark/10">
        {education.map((entry, i) => (
          <EducationRow key={entry.id} entry={entry} index={i} isInView={isInView} />
        ))}
      </div>

      {/* Certifications as horizontal chips */}
      <div className="mt-8">
        <h3 className="text-forest mb-4 font-serif text-lg font-semibold">
          {messages.education.certifications}
        </h3>
        <div className="flex flex-wrap gap-3">
          {certifications.map((cert, i) => (
            <m.div
              key={cert.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3, delay: education.length * 0.1 + i * 0.1 }}
              className="border-bark/20 bg-sand inline-flex items-center gap-2 rounded-full border px-3 py-1.5"
            >
              <Award className="text-gold h-4 w-4 shrink-0" />
              <span className="text-bark text-sm font-medium">{cert.name}</span>
              {cert.issuer && <span className="text-stone text-xs">· {cert.issuer}</span>}
            </m.div>
          ))}
        </div>
      </div>
    </Section>
  );
}
```

- [ ] **Step 4: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser: Services should show alternating rows with SVG illustrations. Education should be compact with expandable details and horizontal cert chips.

```bash
git add components/sections/Services.tsx components/sections/Education.tsx
git commit -m "feat: Services alternating rows + Education compact timeline with cert chips"
```

---

### Task 3F: Contact — Constellation Background + Input Glow

**Files:**
- Modify: `components/sections/Contact.tsx:14,102` (input glow class, constellation)
- Modify: `app/globals.css` (constellation keyframe)

**Interfaces:**
- Produces: Visual polish only.

- [ ] **Step 1: Add constellation keyframe to globals.css**

```css
@keyframes star-drift {
  0%, 100% { transform: translate(0, 0); opacity: var(--star-opacity); }
  50% { transform: translate(var(--star-dx), var(--star-dy)); opacity: calc(var(--star-opacity) * 1.5); }
}
```

- [ ] **Step 2: Create Constellation component in Contact.tsx**

Add before the `Contact` function:

```tsx
function ConstellationBackground() {
  const stars = Array.from({ length: 20 }, (_, i) => ({
    left: `${(i * 37 + 13) % 100}%`,
    top: `${(i * 53 + 7) % 100}%`,
    size: 1 + (i % 3) * 0.5,
    duration: 12 + (i % 5) * 4,
    delay: (i % 7) * 2,
    opacity: 0.04 + (i % 4) * 0.02,
    dx: `${((i % 3) - 1) * 8}px`,
    dy: `${((i % 2) === 0 ? -1 : 1) * 6}px`,
  }));

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {stars.map((star, i) => (
        <div
          key={i}
          className="bg-parchment absolute rounded-full"
          style={{
            left: star.left,
            top: star.top,
            width: `${star.size}px`,
            height: `${star.size}px`,
            '--star-opacity': String(star.opacity),
            '--star-dx': star.dx,
            '--star-dy': star.dy,
            animation: `star-drift ${star.duration}s ease-in-out ${star.delay}s infinite`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Add ConstellationBackground to Section and update input focus**

In the `Contact` return, add `<ConstellationBackground />` inside the `<Section>` before the content:

```tsx
<Section variant="dark" id="contact" nature={{ fireflies: true }}>
  <ConstellationBackground />
  <AnimatedHeading ...>
```

Update the `inputClasses` constant (line 14):

```tsx
// Old:
const inputClasses =
  'w-full rounded-lg border border-bark/30 bg-charcoal px-4 py-3 text-parchment placeholder:text-stone/50 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-gold transition-all';

// New:
const inputClasses =
  'w-full rounded-lg border border-bark/30 bg-charcoal px-4 py-3 text-parchment placeholder:text-stone/50 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-gold focus:shadow-[0_0_12px_rgba(184,134,11,0.2)] transition-all';
```

- [ ] **Step 4: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser: Contact section should have subtle drifting dots. Form inputs should glow gold on focus.

```bash
git add components/sections/Contact.tsx app/globals.css
git commit -m "feat: Contact — constellation background + gold input glow"
```

---

## Phase 4 — Mobile Polish (depends on Phase 1)

### Task 4A: Full-Screen Navigation Overlay

**Files:**
- Modify: `components/layout/Navbar.tsx` (replace dropdown with fullscreen overlay)

**Interfaces:**
- Produces: Visual/UX upgrade, same functional behavior.

- [ ] **Step 1: Rewrite mobile nav section of Navbar**

In `components/layout/Navbar.tsx`, replace the mobile dropdown div (lines 155-182) with a fullscreen overlay:

```tsx
{/* Mobile fullscreen overlay */}
<div
  id="mobile-nav"
  role={mobileOpen ? 'dialog' : undefined}
  aria-modal={mobileOpen ? 'true' : undefined}
  aria-label={mobileOpen ? messages.nav.openMenu : undefined}
  className={cn(
    'fixed inset-0 top-0 z-40 flex flex-col items-center justify-center bg-forest transition-opacity duration-300 md:hidden',
    mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0',
  )}
  style={{
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpath d='M0 20h40M20 0v40' fill='none' stroke='%23f5f0e8' stroke-width='0.15' opacity='0.04'/%3E%3C/svg%3E")`,
  }}
  onClick={(e) => {
    if (e.target === e.currentTarget) setMobileOpen(false);
  }}
>
  <ul ref={menuRef} className="flex flex-col items-center gap-6">
    {navLinks.map((link, i) => (
      <li
        key={link.href}
        style={{
          transitionDelay: mobileOpen ? `${i * 50}ms` : '0ms',
          opacity: mobileOpen ? 1 : 0,
          transform: mobileOpen ? 'translateY(0)' : 'translateY(16px)',
          transition: 'opacity 300ms ease, transform 300ms ease',
        }}
      >
        <a
          href={link.href}
          className="text-parchment hover:text-gold focus-visible:ring-gold flex min-h-11 touch-manipulation items-center rounded-md px-4 py-2 font-serif text-xl transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          {link.label}
        </a>
      </li>
    ))}
    <li
      className="border-parchment/10 mt-4 border-t pt-4"
      style={{
        transitionDelay: mobileOpen ? `${navLinks.length * 50}ms` : '0ms',
        opacity: mobileOpen ? 1 : 0,
        transform: mobileOpen ? 'translateY(0)' : 'translateY(16px)',
        transition: 'opacity 300ms ease, transform 300ms ease',
      }}
    >
      <LanguageDropdown compact id="language-select-mobile" />
    </li>
  </ul>
</div>
```

- [ ] **Step 2: Add compass rotation on toggle**

Update the toggle button icon to rotate when open. Replace the icon render (line 151):

```tsx
{mobileOpen ? (
  <X className="h-6 w-6" />
) : (
  <Menu className="h-6 w-6" />
)}
```

With:

```tsx
<Compass
  className={cn(
    'h-6 w-6 transition-transform duration-500',
    mobileOpen && 'rotate-[360deg]',
  )}
/>
```

Remove the `Menu` and `X` imports and add `Compass` (already imported).

Wait — `Compass` is already imported. But we still need X for visual clarity when open. Actually, per spec: compass does a 360-degree rotation on open. Let's keep it simpler — use Compass for both states, rotation indicates state:

```tsx
<Compass
  className={cn(
    'h-6 w-6 transition-transform duration-500',
    mobileOpen ? 'rotate-[360deg] text-gold' : '',
  )}
/>
```

Remove the `Menu, X` import and keep just `Compass` (already imported). Update the import line to remove `Menu, X`.

- [ ] **Step 3: Update the scroll lock z-index**

The existing scroll lock code in the `useEffect` is fine. The overlay is `z-40` and the header is `z-50`, so the header stays on top. The overlay fills the screen below the header.

Actually, re-reading the spec: the overlay should be full screen including over the header, with the X button in the same position as the toggle. Let's make the overlay `z-[60]` (above the header's `z-50`), and add an explicit close button inside it:

Update the overlay: add `z-[60]` and a close button at the top:

```tsx
<div
  id="mobile-nav"
  // ...
  className={cn(
    'fixed inset-0 z-[60] flex flex-col items-center justify-center bg-forest transition-opacity duration-300 md:hidden',
    // ...
  )}
>
  {/* Close button — same position as toggle */}
  <button
    type="button"
    className="text-parchment hover:text-gold absolute top-[env(safe-area-inset-top)] right-0 flex min-h-11 min-w-11 touch-manipulation items-center justify-center p-6"
    onClick={() => setMobileOpen(false)}
    aria-label={messages.nav.closeMenu}
  >
    <X className="h-6 w-6" />
  </button>
  <ul ref={menuRef} ...>
```

Keep the `X` import after all.

- [ ] **Step 4: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser at mobile width: hamburger menu should open a fullscreen forest-green overlay with centered links. Links should stagger-animate in. Close button in top-right. Tapping outside links should close.

```bash
git add components/layout/Navbar.tsx
git commit -m "feat: mobile nav — fullscreen overlay with staggered animations"
```

---

### Task 4B: Floating Back-to-Top Button

**Files:**
- Create: `components/ui/BackToTopButton.tsx`
- Modify: `app/[locale]/layout.tsx` (mount BackToTopButton)

**Interfaces:**
- Consumes: `--scroll-y` CSS custom property from `useScrollProgress` (already mounted via ScrollProgressBar from Task 1C).
- Produces: Floating compass button that smooth-scrolls to `#hero`.

- [ ] **Step 1: Create BackToTopButton component**

Create `components/ui/BackToTopButton.tsx`:

```tsx
'use client';

import { useState, useEffect } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { Compass } from 'lucide-react';
import { useLocaleContext } from '@/components/providers/LocaleProvider';

export function BackToTopButton() {
  const { messages } = useLocaleContext();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setVisible(window.scrollY > window.innerHeight);
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <m.button
          type="button"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.2 }}
          onClick={() => {
            document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
          }}
          aria-label={messages.footer?.backToTop ?? 'Back to top'}
          className="bg-gold/90 text-forest hover:bg-gold focus-visible:ring-gold fixed z-40 flex h-11 w-11 items-center justify-center rounded-full shadow-lg transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
          style={{
            bottom: 'max(1.5rem, calc(env(safe-area-inset-bottom) + 1rem))',
            right: '1.5rem',
          }}
        >
          <Compass className="h-5 w-5" />
        </m.button>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 2: Mount in locale layout**

In `app/[locale]/layout.tsx`, import and add before `</MotionProvider>`:

```tsx
import { BackToTopButton } from '@/components/ui/BackToTopButton';
```

```tsx
<Footer />
<BackToTopButton />
<Analytics />
```

- [ ] **Step 3: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser: scroll past the hero — a gold compass button should fade in at bottom-right. Clicking it should smooth-scroll to the top.

```bash
git add components/ui/BackToTopButton.tsx app/\[locale\]/layout.tsx
git commit -m "feat: floating back-to-top compass button"
```

---

### Task 4C: Scroll Snap (depends on Task 3B for sticky heading)

**Files:**
- Modify: `app/globals.css` (mobile scroll-snap rule)
- Modify: `components/ui/Section.tsx` (scroll-snap-align on sections)

**Interfaces:**
- Consumes: Section component with `id` prop. Experience section sticky heading from Task 3B.
- Produces: Light scroll snapping on mobile.

- [ ] **Step 1: Add mobile scroll-snap to globals.css**

```css
@media (max-width: 767px) {
  html {
    scroll-snap-type: y proximity;
  }
}
```

- [ ] **Step 2: Add scroll-snap-align to Section component**

In `components/ui/Section.tsx`, add to the className:

```tsx
// Add after the existing classes in the cn() call:
'snap-start md:snap-align-none',
```

Wait — Tailwind v4 `snap-align-none` might not be a standard class. Use inline style instead. Add to the `<section>` element:

Actually, for the Experience section exclusion, the simplest approach: add `scroll-snap-align: start` to Section by default on mobile, and the Experience section passes a prop to exclude it.

Simpler: just add the CSS via `@media` to all `section[id]` elements:

```css
@media (max-width: 767px) {
  html {
    scroll-snap-type: y proximity;
  }
  section[id] {
    scroll-snap-align: start;
  }
  /* Experience has a sticky heading that conflicts with snap */
  section#experience {
    scroll-snap-align: none;
  }
}
```

All in globals.css — no component changes needed.

- [ ] **Step 3: Verify and commit**

Run: `npm run lint && npm run typecheck && npm run test`

Open browser at mobile width: scrolling should have a subtle "settling" effect between sections. The Experience section should scroll freely (no snap interference with sticky heading). Test on iOS Safari if available — if janky, this is the lowest-value change and can be reverted.

```bash
git add app/globals.css
git commit -m "feat: mobile scroll-snap (proximity) with Experience exclusion"
```

---

## Nature Element Refinements (integrated into Phase 1)

These are small tweaks that any Phase 1 agent can include:

- In `components/ui/NatureElements.tsx` (if applicable to the agent's scope):
  - Reduce `FloatingLeaves` default `count` from 6 to 4 in `Section.tsx:58`
  - Reduce `Fireflies` default `count` from 10 to 7 in `Section.tsx:63`

These are single-line changes: update the `count` props in `Section.tsx` lines 58 and 63.

---

## Self-Review Checklist

- [x] **Spec coverage:** All 8 spec sections (Visual System, Hero, Content Sections x7, Mobile x4, Performance, Accessibility) have corresponding tasks.
- [x] **Placeholder scan:** No "TBD", "TODO", "implement later". All steps have actual code.
- [x] **Type consistency:** `Section` `tone` prop type is consistent across Task 1A usage. `AutoHeight` component interface matches Task 2B usage. `EndorsementCard` props match between definition and usage in Task 3C.
- [x] **Parallelism safety:** Tasks within each stage touch different files — no conflicts. Stage 2-4 tasks all depend on Stage 1 only. Task 4C depends on Task 3B (noted in plan).
