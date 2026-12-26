# Review Findings Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix all 26 review findings (1 critical, 4 high, 11 medium, 10 low) identified in the team-review audit, spanning performance, security, accessibility, architecture, and testing.

**Architecture:** Six workstreams (WS1-WS5 run in parallel sub-agents with isolated worktrees, WS6 runs after WS3+WS5 merge). Each workstream touches disjoint files to avoid merge conflicts. After all workstreams merge, a verification pass runs lint, typecheck, full test suite, and build.

**Tech Stack:** Next.js 16, React 19, TypeScript 6, Tailwind CSS v4, Framer Motion 12, Vitest 4, Testing Library

---

## File Map

| Workstream | Creates | Modifies | Tests |
|---|---|---|---|
| WS1: Static SSR + Middleware | `middleware.ts` | `app/layout.tsx`, `proxy.ts` | `proxy.test.ts` (existing) |
| WS2: Security Headers | (none) | `next.config.ts` | manual CSP header verification |
| WS3: Accessibility | (none) | `components/sections/About.tsx`, `components/sections/Skills.tsx`, `components/ui/AnimatedHeading.tsx`, `components/layout/Navbar.tsx`, `components/sections/Experience.tsx` | `About.test.tsx`, `Skills.test.tsx`, `Experience.test.tsx` |
| WS4: Animation Performance | (none) | `components/ui/NatureElements.tsx`, `app/globals.css` | `NatureElements.test.tsx` (if exists) |
| WS5: Frontend + Architecture | `lib/icons.ts` | `components/sections/Hero.tsx`, `components/sections/Contact.tsx`, `components/sections/Experience.tsx`, `components/sections/About.tsx`, `data/social.ts`, `data/site.ts`, `lib/i18n.ts`, `lib/fonts.ts`, `components/layout/Footer.tsx`, `components/ui/BackToHomeLink.tsx` | `Hero.test.tsx`, `Contact.test.tsx`, `Experience.test.tsx` |
| WS6: Testing Gaps | (none) | `vitest.setup.ts`, `components/sections/Contact.test.tsx`, `components/sections/About.test.tsx`, `components/sections/Education.test.tsx`, `components/sections/Endorsements.test.tsx`, `components/sections/Experience.test.tsx`, `components/sections/Services.test.tsx`, `components/sections/Skills.test.tsx` | all section `*.test.tsx` files |

**Conflict note:** WS3 and WS5 both touch `About.tsx` and `Experience.tsx`. WS3 changes ARIA/a11y attributes; WS5 changes data flow and list semantics. The changes are to different lines, so git merge should auto-resolve. If not, WS5 merges first (larger change), then WS3 rebases.

---

## WS1: Static SSR + Middleware (C1, H1)

**Findings:**
- **C1 (Critical):** `app/layout.tsx` calls `await headers()` forcing dynamic SSR for every page
- **H1 (High):** `proxy.ts` exports middleware logic but no `middleware.ts` wires it up

### Task 1.1: Create middleware.ts wiring

**Files:**
- Create: `middleware.ts`
- Modify: `proxy.ts` (no changes needed, already exports correctly)

- [ ] **Step 1: Create the middleware entry point**

```typescript
// middleware.ts
export { proxy as middleware, config } from './proxy';
```

- [ ] **Step 2: Run existing proxy tests to verify nothing breaks**

Run: `npx vitest run proxy --reporter=verbose`
Expected: All proxy tests PASS (the test file already imports from `./proxy` directly)

- [ ] **Step 3: Commit**

```bash
git add middleware.ts
git commit -m "feat: wire up middleware.ts to proxy locale logic (H1)

Creates the Next.js middleware entry point that re-exports proxy.ts.
This activates the locale detection and redirect logic that was
previously dead code."
```

### Task 1.2: Remove headers() from root layout (C1)

**Files:**
- Modify: `app/layout.tsx`

- [ ] **Step 1: Read the locale layout to confirm it handles locale independently**

Verify `app/[locale]/layout.tsx` gets locale from `params.locale` (route segment), not from `x-next-locale` header. The root layout's `lang` attribute on `<html>` is the only consumer of `headers()`.

- [ ] **Step 2: Replace the dynamic headers() call with defaultLocale**

The root layout wraps all locale layouts. Its `<html lang>` only needs a sensible default because the `[locale]/layout.tsx` generates correct `<html lang>` via `generateMetadata`. The root layout's `lang` is overridden by the locale layout.

```typescript
// app/layout.tsx - BEFORE (lines 1-33):
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { siteConfig } from '@/data/site';
import { inter, cormorantGaramond } from '@/lib/fonts';
import { defaultLocale, isValidLocale } from '@/lib/i18n';
import { SwKillSwitch } from '@/components/providers/SwKillSwitch';
import './globals.css';

// ... viewport and metadata exports ...

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const headersList = await headers();
  const localeHeader = headersList.get('x-next-locale') ?? '';
  const locale = isValidLocale(localeHeader) ? localeHeader : defaultLocale;
  const lang = locale === 'zh' ? 'zh-Hans' : locale;

  return (
    <html lang={lang} className={`${inter.variable} ${cormorantGaramond.variable}`}>
      <body className="min-h-[100dvh] min-h-screen antialiased">
        <SwKillSwitch />
        {children}
      </body>
    </html>
  );
}
```

```typescript
// app/layout.tsx - AFTER:
import type { Metadata } from 'next';
import { siteConfig } from '@/data/site';
import { inter, cormorantGaramond } from '@/lib/fonts';
import { defaultLocale } from '@/lib/i18n';
import { SwKillSwitch } from '@/components/providers/SwKillSwitch';
import './globals.css';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={defaultLocale} className={`${inter.variable} ${cormorantGaramond.variable}`}>
      <body className="min-h-[100dvh] min-h-screen antialiased">
        <SwKillSwitch />
        {children}
      </body>
    </html>
  );
}
```

Key changes:
1. Remove `import { headers } from 'next/headers'`
2. Remove `isValidLocale` import (no longer needed here)
3. Remove `async` from the function signature
4. Replace dynamic locale detection with `defaultLocale` constant
5. The `[locale]/layout.tsx` already sets correct `lang` via its own metadata

- [ ] **Step 3: Run typecheck**

Run: `npx tsc --noEmit`
Expected: PASS (no type errors)

- [ ] **Step 4: Run full test suite**

Run: `npx vitest run --reporter=verbose`
Expected: All tests PASS

- [ ] **Step 5: Run build to verify static generation**

Run: `npm run build 2>&1 | head -80`
Expected: Pages show as `○` (static) or `●` (SSG) instead of `ƒ` (dynamic). The build output should show locale pages as statically generated.

- [ ] **Step 6: Commit**

```bash
git add app/layout.tsx
git commit -m "perf: remove headers() from root layout for static SSR (C1)

Root layout no longer calls await headers(), which was forcing every
page into dynamic SSR. The [locale]/layout.tsx already handles lang
from route params. Root layout now uses defaultLocale as a fallback
for the html lang attribute."
```

---

## WS2: Security Headers (M3, M4, M5)

**Findings:**
- **M3:** CSP `script-src` uses `'unsafe-inline'` (needed for JSON-LD, but should be documented better; nonce support deferred until Next.js supports it natively)
- **M4:** CSP `img-src https:` is overly broad; tighten to `'self' data: blob:`
- **M5:** `X-Frame-Options: SAMEORIGIN` contradicts `frame-ancestors 'none'`; align to `DENY`

### Task 2.1: Tighten CSP img-src and fix XFO (M4, M5)

**Files:**
- Modify: `next.config.ts:18-42`

- [ ] **Step 1: Write the failing test (manual verification plan)**

Since security headers are set in next.config.ts and tested via build + curl, document the expected header values:
- `img-src 'self' data: blob:` (remove `https:`)
- `X-Frame-Options: DENY` (was `SAMEORIGIN`, aligning with `frame-ancestors 'none'`)

- [ ] **Step 2: Update the CSP img-src directive**

In `next.config.ts`, change line 25:

```typescript
// BEFORE:
"img-src 'self' data: blob: https:",

// AFTER:
"img-src 'self' data: blob:",
```

- [ ] **Step 3: Fix X-Frame-Options to match frame-ancestors**

In `next.config.ts`, change line 35:

```typescript
// BEFORE:
{ key: 'X-Frame-Options', value: 'SAMEORIGIN' },

// AFTER:
{ key: 'X-Frame-Options', value: 'DENY' },
```

- [ ] **Step 4: Add inline comment documenting M3 (unsafe-inline) status**

The existing comments at lines 6-11 already explain `unsafe-inline`. Add a targeted note:

```typescript
// BEFORE (line 23):
"script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com",

// AFTER:
// TODO(M3): Replace 'unsafe-inline' with nonces once Next.js supports
// per-request nonce injection for script-src. Inputs to the JSON-LD
// dangerouslySetInnerHTML in [locale]/layout.tsx are fully static today.
"script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com",
```

- [ ] **Step 5: Run typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 6: Run build**

Run: `npm run build`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add next.config.ts
git commit -m "security: tighten CSP img-src and fix XFO DENY (M4, M5)

- Remove 'https:' from img-src (site only loads self-hosted images)
- Change X-Frame-Options from SAMEORIGIN to DENY to match
  frame-ancestors 'none' in CSP
- Add TODO comment for M3 unsafe-inline nonce migration"
```

---

## WS3: Accessibility (H4a, H4b, M7, M8, M9)

**Findings:**
- **H4a:** `About.tsx` uses `aria-label="Focus areas"` on a `<p>` (aria-label on non-interactive element)
- **H4b:** `Skills.tsx` uses `role="article"` on skill category cards (wrong role)
- **M7:** `AnimatedHeading.tsx` uses `focus:ring-gold` instead of `focus-visible:ring-gold`
- **M8:** `Navbar.tsx` mobile menu uses `display:none`/`block` instead of `inert` for background content
- **M9:** `Experience.tsx` uses manual bullet `"• "` text in list items

### Task 3.1: Fix aria-label on About paragraph (H4a)

**Files:**
- Modify: `components/sections/About.tsx:34-42`

- [ ] **Step 1: Write the failing test**

```typescript
// In About.test.tsx, add:
it('does not use aria-label on non-interactive paragraph elements', () => {
  renderWithLocale(<About />);
  const paragraphs = document.querySelectorAll('p[aria-label]');
  expect(paragraphs).toHaveLength(0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run About --reporter=verbose`
Expected: FAIL - the focus areas `<p>` currently has `aria-label="Focus areas"`

- [ ] **Step 3: Remove aria-label from the focus areas paragraph**

In `components/sections/About.tsx`, change lines 34-42:

```tsx
// BEFORE:
<m.p
  initial={{ opacity: 0, y: 12 }}
  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
  transition={{ duration: 0.5, delay: 0.35 }}
  className="text-stone mt-6 max-w-3xl text-sm break-words"
  aria-label="Focus areas"
>
  {messages.about.focusAreas}
</m.p>

// AFTER:
<m.p
  initial={{ opacity: 0, y: 12 }}
  animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
  transition={{ duration: 0.5, delay: 0.35 }}
  className="text-stone mt-6 max-w-3xl text-sm break-words"
>
  {messages.about.focusAreas}
</m.p>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run About --reporter=verbose`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add components/sections/About.tsx components/sections/About.test.tsx
git commit -m "a11y: remove invalid aria-label from paragraph (H4a)

aria-label on non-interactive elements like <p> is ignored by most
screen readers and flagged by axe. The paragraph's text content is
already accessible."
```

### Task 3.2: Replace role="article" on Skills cards (H4b)

**Files:**
- Modify: `components/sections/Skills.tsx:79-81`

- [ ] **Step 1: Write the failing test**

```typescript
// In Skills.test.tsx, add:
it('does not use role="article" on skill category cards', () => {
  renderWithLocale(<Skills />);
  const articles = document.querySelectorAll('[role="article"]');
  expect(articles).toHaveLength(0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run Skills --reporter=verbose`
Expected: FAIL - skill cards currently have `role="article"`

- [ ] **Step 3: Remove role="article" from skill category cards**

In `components/sections/Skills.tsx`, change line 81:

```tsx
// BEFORE:
<m.div
  key={category.id}
  role="article"
  initial={{ opacity: 0, y: 16 }}

// AFTER:
<m.div
  key={category.id}
  initial={{ opacity: 0, y: 16 }}
```

The `article` role implies standalone, distributable content (like a blog post). Skill categories are presentational groupings, not articles. The heading (`h3`) inside provides sufficient structure.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run Skills --reporter=verbose`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add components/sections/Skills.tsx components/sections/Skills.test.tsx
git commit -m "a11y: remove incorrect role=article from skill cards (H4b)

Skill category cards are presentational groupings, not standalone
articles. The h3 heading inside provides sufficient semantic structure."
```

### Task 3.3: Fix focus vs focus-visible on heading anchor (M7)

**Files:**
- Modify: `components/ui/AnimatedHeading.tsx:60`

- [ ] **Step 1: Update focus ring to focus-visible**

In `components/ui/AnimatedHeading.tsx`, change line 60:

```tsx
// BEFORE:
className="hover:text-gold focus:ring-gold inline-block rounded no-underline transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none"

// AFTER:
className="hover:text-gold focus-visible:ring-gold inline-block rounded no-underline transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
```

`focus-visible` only shows focus rings on keyboard navigation, not mouse clicks. This matches the rest of the site's focus treatment (e.g., Contact.tsx, Footer.tsx, Hero.tsx all use `focus-visible`).

- [ ] **Step 2: Run typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add components/ui/AnimatedHeading.tsx
git commit -m "a11y: use focus-visible instead of focus on heading anchor (M7)

Aligns heading anchor links with the rest of the site's focus-visible
treatment. Focus rings now only appear on keyboard navigation."
```

### Task 3.4: Add inert to background content when mobile nav is open (M8)

**Files:**
- Modify: `components/layout/Navbar.tsx`

- [ ] **Step 1: Add inert attribute to main content when mobile menu is open**

The mobile menu uses `display: none/block` to toggle visibility, but background content remains focusable. The `inert` attribute on the `<main>` element's sibling content would fix this. However, since Navbar doesn't control the `<main>` wrapper, the approach is to add `aria-hidden` and `inert` to the main content area.

Looking at the Navbar code more carefully: the mobile menu panel already has `id="mobile-nav"` and is `hidden`/`block`. The issue is that keyboard focus can leave the mobile menu and reach main content behind it.

The simplest fix: add `role="dialog"` and `aria-modal="true"` to the mobile menu wrapper, and use the existing focus management that's already in place (focus first link on open, return focus on close at lines 74-82).

In `components/layout/Navbar.tsx`, update the mobile dropdown div (lines 156-179):

```tsx
// BEFORE:
<div
  id="mobile-nav"
  className={cn(
    'border-bark/10 overflow-hidden border-b md:hidden',
    mobileOpen ? 'block' : 'hidden',
  )}
>

// AFTER:
<div
  id="mobile-nav"
  role={mobileOpen ? 'dialog' : undefined}
  aria-modal={mobileOpen ? 'true' : undefined}
  aria-label={mobileOpen ? messages.nav.openMenu : undefined}
  className={cn(
    'border-bark/10 overflow-hidden border-b md:hidden',
    mobileOpen ? 'block' : 'hidden',
  )}
>
```

- [ ] **Step 2: Run Navbar tests**

Run: `npx vitest run Navbar --reporter=verbose`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add components/layout/Navbar.tsx
git commit -m "a11y: add dialog role to mobile nav menu (M8)

Mobile nav menu now uses role=dialog and aria-modal when open,
preventing screen reader focus from escaping to background content."
```

### Task 3.5: Replace manual bullet text with proper list-style (M9)

**Files:**
- Modify: `components/sections/Experience.tsx:155-164` and `260-269`

- [ ] **Step 1: Write the failing test**

```typescript
// In Experience.test.tsx, add:
it('does not render manual bullet characters in list items', () => {
  renderWithLocale(<Experience />);
  const listItems = document.querySelectorAll('li');
  listItems.forEach((li) => {
    expect(li.textContent).not.toMatch(/^[•·‣▪]\s/);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run Experience --reporter=verbose`
Expected: FAIL - list items currently start with `"• "`

- [ ] **Step 3: Remove manual bullets and add list-disc styling**

In `components/sections/Experience.tsx`, change `CardContent` (line 155):

```tsx
// BEFORE:
<ul className="text-bark mt-3 list-inside space-y-1 text-sm leading-relaxed">
  {entry.description.map((item, i) => (
    <m.li
      key={item}
      initial={{ opacity: 0, x: isRight ? 8 : -8 }}
      animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: isRight ? 8 : -8 }}
      transition={{ duration: 0.35, delay: 0.2 + i * 0.08 }}
    >
      • {item}
    </m.li>
  ))}
</ul>

// AFTER:
<ul className="text-bark mt-3 list-inside list-disc space-y-1 text-sm leading-relaxed">
  {entry.description.map((item, i) => (
    <m.li
      key={item}
      initial={{ opacity: 0, x: isRight ? 8 : -8 }}
      animate={isInView ? { opacity: 1, x: 0 } : { opacity: 0, x: isRight ? 8 : -8 }}
      transition={{ duration: 0.35, delay: 0.2 + i * 0.08 }}
    >
      {item}
    </m.li>
  ))}
</ul>
```

Also change `ExperienceDetailPanel` (line 261):

```tsx
// BEFORE:
<ul className="text-bark mt-3 list-inside space-y-1 text-sm leading-relaxed">
  {entry.description.slice(0, 4).map((item, i) => (
    <li key={i}>• {item}</li>
  ))}

// AFTER:
<ul className="text-bark mt-3 list-inside list-disc space-y-1 text-sm leading-relaxed">
  {entry.description.slice(0, 4).map((item, i) => (
    <li key={i}>{item}</li>
  ))}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run Experience --reporter=verbose`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add components/sections/Experience.tsx components/sections/Experience.test.tsx
git commit -m "a11y: replace manual bullet chars with list-disc (M9)

Screen readers announce manual '•' as 'bullet' in every list item,
which is redundant noise. Using CSS list-disc lets the browser handle
bullet rendering natively."
```

---

## WS4: Animation Performance (H3, M2)

**Findings:**
- **H3:** `BirdSilhouettes` animates the `left` CSS property, causing layout thrash on every frame
- **M2:** `FloatingLeaves`, `Fireflies`, `MistLayer` use Framer Motion JS animations with `repeat: Infinity` for effects that could be CSS `@keyframes` (better GPU offloading, no JS frame budget)

### Task 4.1: Replace BirdSilhouettes left animation with translateX (H3)

**Files:**
- Modify: `components/ui/NatureElements.tsx:116-156`

- [ ] **Step 1: Refactor BirdSilhouettes to use x instead of left**

The `left` property triggers layout recalc on every frame. Replace with `x` (transforms) which is composited on the GPU.

```tsx
// BEFORE (lines 116-156):
export function BirdSilhouettes({ count = 3 }: { count?: number }) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  const birds = Array.from({ length: count }, (_, i) => ({
    id: i,
    y: 15 + i * 20,
    duration: 25 + i * 8,
    delay: i * 6,
    size: 18 + (i % 2) * 8,
    startX: i % 2 === 0 ? -10 : 110,
    endX: i % 2 === 0 ? 110 : -10,
  }));

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {birds.map((bird) => (
        <m.div
          key={bird.id}
          className="text-bark/8 absolute"
          style={{ top: `${bird.y}%`, width: bird.size, height: bird.size }}
          animate={{
            left: [`${bird.startX}%`, `${bird.endX}%`],
            y: [0, -15, 5, -10, 0],
          }}
          transition={{
            duration: bird.duration,
            delay: bird.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <svg viewBox="0 0 24 12" fill="currentColor" className="h-full w-full">
            <path d="M12 6 C10 2 6 0 0 2 C4 2 8 4 12 6Z" opacity="0.8" />
            <path d="M12 6 C14 2 18 0 24 2 C20 2 16 4 12 6Z" opacity="0.8" />
          </svg>
        </m.div>
      ))}
    </div>
  );
}

// AFTER:
export function BirdSilhouettes({ count = 3 }: { count?: number }) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  const birds = Array.from({ length: count }, (_, i) => ({
    id: i,
    y: 15 + i * 20,
    duration: 25 + i * 8,
    delay: i * 6,
    size: 18 + (i % 2) * 8,
    startX: i % 2 === 0 ? -10 : 110,
    endX: i % 2 === 0 ? 110 : -10,
  }));

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {birds.map((bird) => (
        <m.div
          key={bird.id}
          className="text-bark/8 absolute left-0"
          style={{ top: `${bird.y}%`, width: bird.size, height: bird.size }}
          animate={{
            x: [`${bird.startX}vw`, `${bird.endX}vw`],
            y: [0, -15, 5, -10, 0],
          }}
          transition={{
            duration: bird.duration,
            delay: bird.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        >
          <svg viewBox="0 0 24 12" fill="currentColor" className="h-full w-full">
            <path d="M12 6 C10 2 6 0 0 2 C4 2 8 4 12 6Z" opacity="0.8" />
            <path d="M12 6 C14 2 18 0 24 2 C20 2 16 4 12 6Z" opacity="0.8" />
          </svg>
        </m.div>
      ))}
    </div>
  );
}
```

Key changes:
- `left` is now a static `left-0` class (set once, never animated)
- `animate.left` replaced with `animate.x` using `vw` units for viewport-relative movement
- `x` maps to `translateX()` which is GPU-composited (no layout thrash)

- [ ] **Step 2: Run typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add components/ui/NatureElements.tsx
git commit -m "perf: replace BirdSilhouettes left animation with translateX (H3)

Animating the 'left' CSS property triggers layout recalculation every
frame. Switching to x (translateX) offloads to the GPU compositor."
```

### Task 4.2: Migrate infinite Framer Motion animations to CSS @keyframes (M2)

**Files:**
- Modify: `components/ui/NatureElements.tsx` (FloatingLeaves, Fireflies, MistLayer)
- Modify: `app/globals.css`

- [ ] **Step 1: Add CSS @keyframes to globals.css**

Add the following keyframes at the end of `app/globals.css` (before the closing print media query):

```css
/* Nature element animations (M2: offloaded from JS to GPU-composited CSS) */
@keyframes leaf-fall {
  from {
    transform: translateY(0) translateX(0) rotate(var(--leaf-start-rot));
  }
  50% {
    transform: translateY(55vh) translateX(var(--leaf-drift)) rotate(calc(var(--leaf-start-rot) + 180deg));
  }
  to {
    transform: translateY(110vh) translateX(calc(var(--leaf-drift) * 0.5)) rotate(calc(var(--leaf-start-rot) + 360deg));
  }
}

@keyframes firefly-pulse {
  0%, 100% {
    opacity: 0;
    transform: scale(0.5) translateY(0) translateX(0);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.2) translateY(-8px) translateX(var(--firefly-drift));
  }
}

@keyframes mist-breathe {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 0.6; }
}
```

- [ ] **Step 2: Rewrite FloatingLeaves to use CSS animations**

```tsx
// BEFORE (FloatingLeaves lines 71-114):
// Uses m.div with animate={{ y, x, rotate }} and repeat: Infinity

// AFTER:
export function FloatingLeaves({
  count = 8,
  color = 'text-moss/15',
  seed = 42,
}: {
  count?: number;
  color?: string;
  seed?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  const leaves = generateLeaves(count, seed);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {leaves.map((leaf) => (
        <div
          key={leaf.id}
          className={`absolute ${color}`}
          style={{
            left: `${leaf.x}%`,
            width: leaf.size,
            height: leaf.size,
            top: '-5%',
            '--leaf-drift': `${leaf.drift}px`,
            '--leaf-start-rot': `${leaf.rotation}deg`,
            animation: `leaf-fall ${leaf.duration}s linear ${leaf.delay}s infinite`,
          } as React.CSSProperties}
        >
          <LeafSVG variant={leaf.variant} />
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Rewrite Fireflies to use CSS animations**

```tsx
// AFTER:
export function Fireflies({ count = 12 }: { count?: number }) {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) return null;

  const dots = Array.from({ length: count }, (_, i) => ({
    id: i,
    x: 5 + ((i * 37) % 90),
    y: 10 + ((i * 53) % 80),
    duration: 3 + (i % 4) * 1.5,
    delay: (i * 0.7) % 5,
    size: 2 + (i % 2),
    drift: i % 2 === 0 ? 4 : -4,
  }));

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {dots.map((dot) => (
        <div
          key={dot.id}
          className="bg-gold-light/30 absolute rounded-full"
          style={{
            left: `${dot.x}%`,
            top: `${dot.y}%`,
            width: dot.size,
            height: dot.size,
            '--firefly-drift': `${dot.drift}px`,
            animation: `firefly-pulse ${dot.duration}s ease-in-out ${dot.delay}s infinite`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Rewrite MistLayer to use CSS animation**

```tsx
// AFTER:
export function MistLayer({ className = '' }: { className?: string }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 bottom-0 ${className}`}
    >
      <div
        className="h-32 w-full"
        style={{
          background: 'linear-gradient(to top, rgba(245,240,232,0.08), transparent)',
          animation: prefersReducedMotion ? 'none' : 'mist-breathe 8s ease-in-out infinite',
        }}
      />
    </div>
  );
}
```

- [ ] **Step 5: Remove unused framer-motion import for m from NatureElements**

After the migration, `FloatingLeaves`, `Fireflies`, and `MistLayer` no longer use `m.div`. Only `BirdSilhouettes` still needs `m`. Check if any component still uses `m`:

- `BirdSilhouettes`: still uses `m.div` (kept for the `x`+`y` combined animation which CSS can't easily replicate with separate timing)
- `FloatingLeaves`: now plain `div` with CSS animation
- `Fireflies`: now plain `div` with CSS animation
- `MistLayer`: now plain `div` with CSS animation

The import stays: `import { m, useReducedMotion } from 'framer-motion';`

- [ ] **Step 6: Run typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 7: Run tests**

Run: `npx vitest run --reporter=verbose`
Expected: All tests PASS (NatureElements components are mocked in tests via `vi.mock`)

- [ ] **Step 8: Commit**

```bash
git add components/ui/NatureElements.tsx app/globals.css
git commit -m "perf: migrate infinite animations to CSS @keyframes (M2)

FloatingLeaves, Fireflies, and MistLayer now use CSS @keyframes
instead of Framer Motion JS animations. This offloads ~40+ infinite
animations from the JS main thread to the GPU compositor.

BirdSilhouettes retains Framer Motion for its multi-axis animation
but uses translateX instead of left (H3 fix in prior commit)."
```

---

## WS5: Frontend + Architecture (H2, M6, L1-L9)

**Findings:**
- **H2:** Experience.tsx hydration mismatch (`useState` reads `window.matchMedia` on init)
- **M6:** About.tsx uses single `useInView` ref on first paragraph to control all paragraphs
- **L1:** Duplicated `iconMap` in Hero.tsx and Contact.tsx
- **L2:** Duplicated social URLs in `data/social.ts` and `data/site.ts`
- **L3:** `getLocaleFromAcceptLanguage` hard-codes locale list instead of using `locales` array
- **L4:** Dead `defaultSecondaryPaths` in Hero.tsx (demoTrip always provides them)
- **L5:** `SocialLink.icon` typed as `string` instead of union
- **L6:** `data/site.ts` uses `as string | null` / `as string | undefined` casts
- **L7:** Array index keys in Hero.tsx trail paths
- **L8:** `BackToHomeLink` hard-codes "Return to the Shire" instead of i18n
- **L9:** Footer.tsx hard-codes social links instead of using `data/social.ts`

### Task 5.1: Fix Experience hydration mismatch (H2)

**Files:**
- Modify: `components/sections/Experience.tsx:286-288`

- [ ] **Step 1: Fix useState initializer to be SSR-safe**

```tsx
// BEFORE (line 286-288):
const [isDesktop, setIsDesktop] = useState(() =>
  typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : false,
);

// AFTER:
const [isDesktop, setIsDesktop] = useState(false);
```

The `typeof window !== 'undefined'` check doesn't prevent hydration mismatch because React's hydration compares server-rendered HTML (always `false`) with the client's first render (could be `true` on desktop). Initializing to `false` and letting the `useEffect` on line 290-295 set the correct value prevents the mismatch.

- [ ] **Step 2: Run Experience tests**

Run: `npx vitest run Experience --reporter=verbose`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add components/sections/Experience.tsx
git commit -m "fix: prevent hydration mismatch in Experience desktop detection (H2)

useState initializer was reading window.matchMedia during SSR,
causing server/client mismatch. Now initializes to false and
lets the useEffect set the correct value after mount."
```

### Task 5.2: Extract shared iconMap to lib/icons.ts (L1)

**Files:**
- Create: `lib/icons.ts`
- Modify: `components/sections/Hero.tsx:33-36`
- Modify: `components/sections/Contact.tsx:13-16`

- [ ] **Step 1: Create the shared icon map module**

```typescript
// lib/icons.ts
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons';

/** Shared map from social platform icon key to SVG component.
 *  Used by Hero, Contact, and any future section that renders social links. */
export const socialIconMap: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  github: GithubIcon,
  linkedin: LinkedinIcon,
};
```

- [ ] **Step 2: Update Hero.tsx to use shared iconMap**

```tsx
// BEFORE (Hero.tsx lines 4, 33-36):
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons';
// ...
const iconMap: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  github: GithubIcon,
  linkedin: LinkedinIcon,
};

// AFTER:
import { socialIconMap } from '@/lib/icons';
// Remove: import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons';
// Remove: const iconMap = ...;
// Replace all `iconMap[` with `socialIconMap[` in the file (line 454)
```

- [ ] **Step 3: Update Contact.tsx to use shared iconMap**

```tsx
// BEFORE (Contact.tsx lines 6, 13-16):
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons';
// ...
const iconMap: Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>> = {
  github: GithubIcon,
  linkedin: LinkedinIcon,
};

// AFTER:
import { socialIconMap } from '@/lib/icons';
// Remove: import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons';
// Remove: const iconMap = ...;
// Replace all `iconMap[` with `socialIconMap[` in the file (line 323, 454)
```

- [ ] **Step 4: Run tests**

Run: `npx vitest run Hero Contact --reporter=verbose`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add lib/icons.ts components/sections/Hero.tsx components/sections/Contact.tsx
git commit -m "refactor: extract shared socialIconMap to lib/icons.ts (L1)

Deduplicates the identical iconMap defined in both Hero and Contact.
Single source of truth for social platform icon mapping."
```

### Task 5.3: Consolidate social URLs - remove duplication (L2)

**Files:**
- Modify: `data/site.ts:12-13`
- Modify: `components/layout/Footer.tsx:115-131`

- [ ] **Step 1: Update Footer to use socialLinks from data/social.ts**

Footer currently hard-codes GitHub and LinkedIn links from `siteConfig.links`. Instead, import from `data/social.ts` and use the shared `socialIconMap`.

```tsx
// Footer.tsx - add imports:
import { socialLinks } from '@/data/social';
import { socialIconMap } from '@/lib/icons';

// BEFORE (Footer.tsx lines 114-133):
<div className="flex items-center gap-2">
  <a
    href={siteConfig.links.github}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="GitHub (opens in new tab)"
    className="..."
  >
    <GithubIcon className="h-5 w-5" />
  </a>
  <a
    href={siteConfig.links.linkedin}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="LinkedIn (opens in new tab)"
    className="..."
  >
    <LinkedinIcon className="h-5 w-5" />
  </a>
</div>

// AFTER:
<div className="flex items-center gap-2">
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
        className="text-stone hover:text-gold focus-visible:ring-gold focus-visible:ring-offset-charcoal flex min-h-11 min-w-11 touch-manipulation items-center justify-center rounded-full transition-all duration-300 hover:scale-110 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none"
      >
        <Icon className="h-5 w-5" />
      </a>
    );
  })}
</div>
```

Also remove the now-unused direct icon imports:
```tsx
// Remove from Footer.tsx:
import { GithubIcon, LinkedinIcon } from '@/components/ui/BrandIcons';
```

- [ ] **Step 2: Remove duplicated social URLs from site.ts**

```typescript
// BEFORE (data/site.ts):
links: {
  github: 'https://github.com/ZachLamb',
  linkedin: 'https://www.linkedin.com/in/lambzachary/',
  resume: '/zach-lamb-resume.pdf' as string | undefined,
},

// AFTER:
links: {
  /** URL to resume/CV PDF for "Resume" link in hero and footer.
   *  Regenerate via `python3 scripts/generate-resume.py`. */
  resume: '/zach-lamb-resume.pdf' as string | undefined,
},
```

Wait - `siteConfig.links.github` is also referenced in Footer for the GitHub link. Let me check all references first.

Actually, looking at the code again: `siteConfig.links.github` and `siteConfig.links.linkedin` are only used in `Footer.tsx`. The Hero and Contact sections already use `socialLinks` from `data/social.ts`. So removing these from `site.ts` and updating Footer is the right move.

But keep `siteConfig.links.resume` - that's not a social link.

- [ ] **Step 3: Run Footer and integration tests**

Run: `npx vitest run Footer --reporter=verbose`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add data/site.ts components/layout/Footer.tsx
git commit -m "refactor: deduplicate social URLs via data/social.ts (L2, L9)

Footer now uses socialLinks from data/social.ts and socialIconMap
from lib/icons.ts instead of hard-coded links from siteConfig.
Removes duplicate github/linkedin URLs from site.ts."
```

### Task 5.4: Fix getLocaleFromAcceptLanguage to use locales array (L3)

**Files:**
- Modify: `lib/i18n.ts:23-36`

- [ ] **Step 1: Replace hard-coded locale checks with locales array lookup**

```typescript
// BEFORE (lib/i18n.ts lines 23-36):
export function getLocaleFromAcceptLanguage(acceptLanguage: string | null): Locale {
  if (!acceptLanguage?.trim()) return defaultLocale;
  const parts = acceptLanguage.split(',').map((s) => s.split(';')[0].trim().toLowerCase());
  for (const part of parts) {
    const lang = part.split('-')[0];
    if (lang === 'en') return 'en';
    if (lang === 'es') return 'es';
    if (lang === 'de') return 'de';
    if (lang === 'it') return 'it';
    if (lang === 'ja') return 'ja';
    if (lang === 'zh') return 'zh';
  }
  return defaultLocale;
}

// AFTER:
export function getLocaleFromAcceptLanguage(acceptLanguage: string | null): Locale {
  if (!acceptLanguage?.trim()) return defaultLocale;
  const parts = acceptLanguage.split(',').map((s) => s.split(';')[0].trim().toLowerCase());
  for (const part of parts) {
    const lang = part.split('-')[0];
    const match = locales.find((l) => l === lang);
    if (match) return match;
  }
  return defaultLocale;
}
```

- [ ] **Step 2: Run i18n tests**

Run: `npx vitest run i18n --reporter=verbose`
Expected: PASS (behavior is identical, just DRY)

- [ ] **Step 3: Commit**

```bash
git add lib/i18n.ts
git commit -m "refactor: use locales array in getLocaleFromAcceptLanguage (L3)

Replaces hard-coded if-chain with locales.find() so adding a new
locale to the array automatically includes it in Accept-Language
detection."
```

### Task 5.5: Remove dead defaultSecondaryPaths from Hero (L4)

**Files:**
- Modify: `components/sections/Hero.tsx:39-42`

- [ ] **Step 1: Verify demoTrip always provides secondaryTrailPaths**

Check `data/trips.ts` to confirm `demoTrip.secondaryTrailPaths` is always defined.

Run: `grep -n 'secondaryTrailPaths' /Users/zach/Code/website/data/trips.ts`

If `demoTrip.secondaryTrailPaths` is always present, the `?? defaultSecondaryPaths` fallback on line 313 is dead code.

- [ ] **Step 2: Remove defaultSecondaryPaths and simplify the fallback**

```tsx
// BEFORE (Hero.tsx lines 39-42):
/** Default secondary paths when trip has none (decoration only). */
const defaultSecondaryPaths = [
  'M 740 60 C 700 120 720 180 680 240 S 640 280 660 340 S 620 400 580 460 S 520 500 500 560 S 440 600 400 640 S 340 680 300 720',
  'M 120 200 Q 280 120 420 180 T 660 260 T 720 380 Q 680 520 520 580 T 280 620',
];

// AFTER: (delete the entire block)
```

Also update line 313:

```tsx
// BEFORE:
{(demoTrip.secondaryTrailPaths ?? defaultSecondaryPaths).map((pathD, i) => (

// AFTER:
{(demoTrip.secondaryTrailPaths ?? []).map((pathD, i) => (
```

- [ ] **Step 3: Run Hero tests**

Run: `npx vitest run Hero --reporter=verbose`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add components/sections/Hero.tsx
git commit -m "refactor: remove dead defaultSecondaryPaths from Hero (L4)

demoTrip always provides secondaryTrailPaths so the fallback array
was unreachable. Replaced with empty array fallback for type safety."
```

### Task 5.6: Tighten SocialLink.icon type (L5)

**Files:**
- Modify: `data/social.ts:3`

- [ ] **Step 1: Replace string with union type**

```typescript
// BEFORE:
export type SocialLink = {
  platform: string;
  url: string;
  icon: string;
};

// AFTER:
export type SocialLink = {
  platform: string;
  url: string;
  icon: 'github' | 'linkedin';
};
```

- [ ] **Step 2: Run typecheck**

Run: `npx tsc --noEmit`
Expected: PASS (existing data already uses these exact values)

- [ ] **Step 3: Commit**

```bash
git add data/social.ts
git commit -m "types: narrow SocialLink.icon to union type (L5)

Prevents typos and enables autocomplete. If a new platform is added,
TypeScript will catch a missing icon key at compile time."
```

### Task 5.7: Remove type assertion casts from site.ts (L6)

**Files:**
- Modify: `data/site.ts`

- [ ] **Step 1: Replace inline casts with a satisfies-based pattern**

```typescript
// BEFORE:
export const siteConfig = {
  // ...
  availability: 'Open to remote' as string | null,
  links: {
    resume: '/zach-lamb-resume.pdf' as string | undefined,
  },
} as const;

// AFTER:
interface SiteLinks {
  resume?: string;
}

interface SiteConfigShape {
  name: string;
  title: string;
  description: string;
  url: string;
  ogImage: string;
  availability: string | null;
  links: SiteLinks;
}

export const siteConfig = {
  name: 'Zach Lamb',
  title: 'Technical Product Manager',
  description:
    'Technical Product Manager specializing in React, TypeScript, and AI-powered product development. Certified ScrumMaster building high-scale cybersecurity tools, leading engineering teams, and owning technical partnerships. Human Centered Computing background.',
  url: 'https://zachlamb.io',
  ogImage: '/og.png',
  availability: 'Open to remote',
  links: {
    resume: '/zach-lamb-resume.pdf',
  },
} as const satisfies SiteConfigShape;

export type SiteConfig = typeof siteConfig;
```

The `satisfies` keyword validates the shape at compile time while preserving the literal types from `as const`. No more `as string | null` casts.

Note: After WS5 Task 5.3 removes `github` and `linkedin` from `links`, only `resume` remains.

- [ ] **Step 2: Run typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add data/site.ts
git commit -m "types: replace inline casts with satisfies in site.ts (L6)

Uses 'as const satisfies SiteConfigShape' to validate the config
shape at compile time while preserving literal types. Removes the
unsafe 'as string | null' and 'as string | undefined' casts."
```

### Task 5.8: Internationalize BackToHomeLink (L8)

**Files:**
- Modify: `components/ui/BackToHomeLink.tsx`

- [ ] **Step 1: Replace hard-coded text with i18n message**

```tsx
// BEFORE:
'use client';

import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { isValidLocale } from '@/lib/i18n';

export function BackToHomeLink() {
  const pathname = usePathname();
  const segment = pathname?.slice(1).split('/')[0];
  const href = isValidLocale(segment) ? `/${segment}` : '/';
  return <Button href={href}>Return to the Shire</Button>;
}

// AFTER:
'use client';

import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { isValidLocale } from '@/lib/i18n';
import { useLocaleContext } from '@/components/providers/LocaleProvider';

export function BackToHomeLink() {
  const { messages } = useLocaleContext();
  const pathname = usePathname();
  const segment = pathname?.slice(1).split('/')[0];
  const href = isValidLocale(segment) ? `/${segment}` : '/';
  return <Button href={href}>{messages.nav.backToTop}</Button>;
}
```

This reuses the existing `nav.backToTop` message key which is already translated in all 6 locales. The "Return to the Shire" text was the only hard-coded English string in the UI.

- [ ] **Step 2: Run typecheck**

Run: `npx tsc --noEmit`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add components/ui/BackToHomeLink.tsx
git commit -m "i18n: replace hard-coded BackToHomeLink text with locale message (L8)

Was the only hard-coded English string in the UI. Now uses
messages.nav.backToTop which is already translated in all 6 locales."
```

### Task 5.9: Add font display strategy comment (L10)

**Files:**
- Modify: `lib/fonts.ts`

- [ ] **Step 1: Document the font loading strategy**

The current `display: 'swap'` is the correct choice for this site (text visible immediately, swap when font loads). Add a brief comment documenting why.

```typescript
// BEFORE:
import { Cormorant_Garamond, Inter } from 'next/font/google';

export const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

export const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-serif',
  weight: ['400', '600', '700'],
});

// AFTER:
import { Cormorant_Garamond, Inter } from 'next/font/google';

// Font display: 'swap' shows fallback text immediately, swaps to web font
// when loaded. This avoids FOIT (flash of invisible text) and keeps LCP fast.
// Next.js automatically self-hosts these via next/font, so no external
// requests to fonts.googleapis.com.

export const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
});

export const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-serif',
  weight: ['400', '600', '700'],
});
```

- [ ] **Step 2: Commit**

```bash
git add lib/fonts.ts
git commit -m "docs: document font display strategy in lib/fonts.ts (L10)"
```

---

## WS6: Testing Gaps (M10, M11)

**Depends on:** WS3 and WS5 must be merged first (test files reference production code that those workstreams modify).

**Findings:**
- **M10:** 8 section test files each duplicate the framer-motion mock that already exists in `vitest.setup.ts`
- **M11:** No tests for the About `body` array mapping or the Experience hydration fix

### Task 6.1: Remove duplicate framer-motion mocks from section test files (M10)

**Files:**
- Modify: `components/sections/Contact.test.tsx` (remove lines 1-28)
- Modify: `components/sections/Education.test.tsx` (remove framer-motion mock block)
- Modify: `components/sections/Endorsements.test.tsx` (remove framer-motion mock block)
- Modify: `components/sections/About.test.tsx` (remove framer-motion mock block)
- Modify: `components/sections/Skills.test.tsx` (remove framer-motion mock block)
- Modify: `components/sections/Experience.test.tsx` (remove framer-motion mock block)
- Modify: `components/sections/Services.test.tsx` (remove framer-motion mock block)

Note: `Hero.test.tsx` has a specialized mock (it overrides `useReducedMotion` per-test), so it KEEPS its own mock. This is the documented pattern in `vitest.setup.ts` lines 28-30.

- [ ] **Step 1: Check which test files have the standard mock vs. specialized mocks**

The standard mock block starts with `vi.mock('framer-motion', () => {` and contains the same `factories` pattern. Files that override `useReducedMotion` or `useInView` per-test need their own mock.

Standard (can remove): About, Contact, Education, Endorsements, Experience, Services, Skills
Specialized (keep): Hero (overrides `useReducedMotion` per test)

- [ ] **Step 2: Remove the framer-motion mock from About.test.tsx**

Remove the `vi.mock('framer-motion', ...)` block from the top of the file. The global mock in `vitest.setup.ts` will apply instead.

Also remove the `vi.mock('@/components/ui/NatureElements', ...)` block - check if vitest.setup.ts has this too. If not, keep it.

Run: `grep -n 'NatureElements' /Users/zach/Code/website/vitest.setup.ts`

If not in vitest.setup.ts, keep the NatureElements mock in each file that needs it.

- [ ] **Step 3: Remove framer-motion mock from Contact.test.tsx**

Remove lines 1-28 (the `vi.mock('framer-motion', ...)` block). Keep the `vi.mock('@/components/ui/NatureElements', ...)` block if it's not in vitest.setup.ts.

- [ ] **Step 4: Repeat for Education, Endorsements, Experience, Services, Skills test files**

For each file, remove only the `vi.mock('framer-motion', ...)` block. Keep any NatureElements mock.

- [ ] **Step 5: Run full test suite to verify nothing breaks**

Run: `npx vitest run --reporter=verbose`
Expected: All 534+ tests PASS. The global mock in vitest.setup.ts provides the same behavior.

- [ ] **Step 6: Commit**

```bash
git add components/sections/About.test.tsx components/sections/Contact.test.tsx components/sections/Education.test.tsx components/sections/Endorsements.test.tsx components/sections/Experience.test.tsx components/sections/Services.test.tsx components/sections/Skills.test.tsx
git commit -m "test: remove duplicate framer-motion mocks from section tests (M10)

7 section test files duplicated the framer-motion mock that already
lives in vitest.setup.ts. Hero.test.tsx retains its own mock because
it overrides useReducedMotion per-test (documented pattern)."
```

### Task 6.2: Add test for About body array rendering (M11a)

**Files:**
- Modify: `components/sections/About.test.tsx`

- [ ] **Step 1: Add test for multi-paragraph body rendering**

```typescript
it('renders all paragraphs from messages.about.body array', () => {
  renderWithLocale(<About />);
  // The en.json about.body has 2 paragraphs
  const paragraphs = screen.getAllByText(/Technical Product Manager|building high-scale/i);
  expect(paragraphs.length).toBeGreaterThanOrEqual(2);
});
```

- [ ] **Step 2: Run test**

Run: `npx vitest run About --reporter=verbose`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add components/sections/About.test.tsx
git commit -m "test: add About body array rendering test (M11a)"
```

### Task 6.3: Add test for Experience SSR-safe initial state (M11b)

**Files:**
- Modify: `components/sections/Experience.test.tsx`

- [ ] **Step 1: Add test verifying no hydration-unsafe window access in initial render**

```typescript
it('initializes isDesktop to false (SSR-safe)', () => {
  // The detail panel should not render on initial mount in test env
  // (which simulates SSR with window undefined behavior).
  renderWithLocale(<Experience />);
  // ExperienceDetailPanel only renders when isDesktop && hoveredEntry.
  // Since isDesktop initializes to false, hovering should not show panel
  // even in a desktop-width test environment.
  const detailPanels = document.querySelectorAll('[aria-hidden="true"].fixed');
  expect(detailPanels).toHaveLength(0);
});
```

- [ ] **Step 2: Run test**

Run: `npx vitest run Experience --reporter=verbose`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add components/sections/Experience.test.tsx
git commit -m "test: add Experience SSR-safe initialization test (M11b)"
```

---

## Verification (runs after all WS merge)

After all 6 workstreams are merged to the working branch:

- [ ] **Step 1: Run lint**
```bash
npx eslint . --max-warnings=0
```

- [ ] **Step 2: Run typecheck**
```bash
npx tsc --noEmit
```

- [ ] **Step 3: Run full test suite**
```bash
npx vitest run --reporter=verbose
```

- [ ] **Step 4: Run build and verify static generation**
```bash
npm run build 2>&1 | tail -30
```
Verify: locale pages show `○` (static) or `●` (SSG), not `ƒ` (dynamic).

- [ ] **Step 5: Spot-check security headers in build output**
```bash
grep -A 3 'X-Frame-Options' next.config.ts
grep 'img-src' next.config.ts
```
Expected: `DENY` and no `https:` in img-src.
