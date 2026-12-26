# Elevated Trail UI Upgrade — Design Spec

**Date:** 2026-06-20
**Approach:** "Elevated Trail" — modernize the existing outdoor/trail-map theme, differentiate sections visually, improve mobile experience
**Scope:** Substantial upgrade (multi-day effort, section-by-section)

---

## 1. Visual System

### 1.1 Color Progression

Add scroll-based warmth progression to light sections. The current single `parchment` tone for every light section creates a flat reading experience.

| Section position | Background tone | CSS custom property |
|------------------|----------------|---------------------|
| Top (About, Experience) | Warm parchment (current `#f5f0e8`) | `--color-parchment` (unchanged) |
| Middle (Endorsements, Projects) | Cool parchment (`#f0f0e8`) | `--color-parchment-cool` (new) |
| Lower (Services, Education) | Warm dusk (`#e8ddd0`) | `--color-parchment-warm` (new) |

The Section component's `variant="light"` accepts an optional `tone` prop: `"warm"` (default), `"cool"`, `"dusk"`.

### 1.2 Typography

- **Hero h1:** Increase to `text-6xl md:text-8xl`. Add subtle `text-shadow: 0 2px 8px rgba(0,0,0,0.3)` for depth.
- **Section h2s:** Increase from current `text-3xl md:text-4xl` to `text-4xl md:text-5xl` in `AnimatedHeading.tsx` for stronger hierarchy above card-level `text-xl` headings.
- **Roman numeral subtitles:** Reduce font size from `text-sm` to `text-xs` for more editorial restraint (letter-spacing is already `tracking-[0.2em]`, which is correct).
- **Display weight:** Use Cormorant Garamond 700 (already loaded) at hero scale; consider adding 800 weight if available via Google Fonts for the h1 only.

### 1.3 Dividers

Current SVG mountain/treeline dividers have fills at 4-6% opacity (Tailwind `bark/4` to `bark/6`) — present but too subtle to read as intentional section breaks.

- Increase fill opacity to 10-15% (`bark/10` to `bark/15`)
- Add CSS-based parallax: wrap each divider in a container with `transform: translateY(calc(var(--scroll-progress) * -10px))` using a lightweight scroll listener that sets a CSS custom property. Near and far mountain layers get different multipliers.
- Dividers between warm→cool sections use the target section's background color as fill.

### 1.4 Nature Elements

- Reduce particle count by ~30% — fewer but more carefully placed
- Add static pine silhouettes at section edges (the `pines` prop on Section already exists) to more sections
- Firefly pulse animation: slow down slightly (current cycle feels fast), increase glow radius

---

## 2. Hero Section

### 2.1 Background: Animated Topographic Contour Field

Replace the current low-contrast trail-map SVG with a richer topographic visualization.

**Contour lines:**
- 3-4 concentric contour groups at different positions across the viewport
- Each group: 3-5 nested ellipses/paths with varying radii
- Opacity: 10-18% (up from current 3-8%)
- CSS `@keyframes` for slow continuous drift: each contour group translates on a unique sine-wave cycle (10-20s periods, 5-15px amplitude)
- No mouse interaction — purely ambient animation
- `prefers-reduced-motion`: render static at end-state positions

**Trail path:**
- Keep the dashed path draw-on animation
- Increase stroke-width to 2.5 (from 2), opacity to 0.2-0.25 (from 0.14)
- Trail markers remain, slightly larger (scale 1.2x), opacity 0.2 (from 0.15)

**Mountain backdrop:**
- Increase layer opacities: far mountains 0.06 (from 0.03), near mountains 0.10 (from 0.05), treeline 0.08 (from 0.04)
- Add slow vertical sway: CSS animation, 1-2px translateY over 8-10s cycle, different phase per layer
- `prefers-reduced-motion`: static

### 2.2 Headline & CTAs

- h1: `text-6xl md:text-8xl` with text-shadow
- Subtitle (role): increase spacing slightly, keep current size
- Availability badge: keep current design (it's clean)

**TaglineCycler:**
- Replace fixed `min-h-[112px]` mobile reservation with a tighter fit. The current `AnimatePresence mode="wait"` unmounts the exiting tagline before mounting the next, which prevents pre-measuring the incoming height. Approach: wrap the cycler in a `ResizeObserver`-backed container that animates `height` via CSS `transition: height 300ms ease` whenever its content resizes. The observer fires after the new tagline mounts, and the container smoothly transitions to the new measured height. This eliminates dead whitespace without needing to pre-render all taglines off-screen.

**Social icons:**
- Maintain current 44px touch targets
- Add a subtle gold glow (`box-shadow: 0 0 12px rgba(184,134,11,0.3)`) on hover for the LinkedIn icon — recruiters' primary click target

---

## 3. Content Sections

### 3.1 About

Minimal changes — this is appropriately simple for a text section.

- **Pull-quote first sentence:** Extract the first sentence of the first paragraph. Render at `text-xl md:text-2xl` with a `border-l-2 border-gold pl-4` left accent. Remaining paragraphs render at current size.
- **Focus areas:** Style as inline tag pills (similar to Badge component but smaller, `text-xs`) instead of plain paragraph text. The current `focusAreas` message is a `·`-delimited string (e.g. `"Technical Product Management · Roadmap Ownership · ..."`). Split on ` · ` at render time in `About.tsx` — no i18n schema change needed. This preserves all 6 locale files as-is.

### 3.2 Experience (Timeline)

The alternating timeline is already the strongest section. Targeted enhancements:

- **Sticky heading on mobile:** The "Trail Log" h2 gets `sticky top-16 z-30 bg-parchment/95 backdrop-blur-sm py-2` on mobile only (`md:static`), so the section title remains visible while scrolling through 4+ timeline cards.
- **TrailProfileGraph inline:** Move the elevation graph from the hover-only detail panel into each timeline card, below the tech stack badges. It's a great visual differentiator that most users never see. Keep it small (`h-10 w-full`).
- **Detail panel accessibility:** Add `onClick` handler to timeline cards on desktop (not just `onMouseEnter`) so keyboard and touch users can trigger the detail panel. The panel should also be dismissable with Escape.

### 3.3 Endorsements → Horizontal Carousel

Replace the 3-column grid with an auto-scrolling horizontal carousel.

**Desktop:**
- Cards scroll horizontally at a slow constant speed (starting value ~30px/s, tune visually)
- Pause on hover or focus-within
- Cards are wider than current grid items (starting value ~400px, tune visually) with more internal padding
- Duplicate the card set for infinite seamless loop (CSS `@keyframes` translateX approach, not JS intervals)
- Left/right navigation arrows at section edges

**Mobile:**
- Native horizontal scroll with `overflow-x: auto`, `scroll-snap-type: x mandatory`, `scroll-snap-align: center` on each card
- Cards are ~85vw wide for peek-through effect
- Horizontal scroll indicator dots below

**Accessibility:**
- `role="region"` with `aria-roledescription="carousel"` and `aria-label`
- Each card: `role="group"` with `aria-roledescription="slide"` and `aria-label="N of M"`
- Navigation arrows: `aria-label="Previous/Next endorsement"`
- `prefers-reduced-motion`: disable auto-scroll, render as static horizontal scroll
- Keyboard: arrow keys navigate between cards when carousel is focused

### 3.4 Skills

Keep the dark-section experience bars but refine them:

- **Skill name positioning:** Move skill names above the bar instead of beside it. This allows bars to span full width of their container, making the relative lengths more readable.
- **Bar styling:** Add a subtle topographic contour pattern inside the bar fill (repeating SVG background on the gradient bar). This ties back to the trail-map theme.
- **Category card backgrounds:** Add the faint contour-line texture (similar to `bg-parchment` but adapted for dark backgrounds — lower opacity, lighter stroke color).
- **Hover interaction:** On bar hover, show the exact years as a tooltip/popover above the bar.

### 3.5 Services → Alternating Full-Width Rows

Replace the 2x2 card grid with alternating left-right rows.

**Layout:**
- Each service renders as a full-width row with max-width constraint
- Odd rows: icon + illustration left, text right
- Even rows: text left, icon + illustration right
- Each row has a subtle line-art illustration related to the service (code brackets, connected users, sparkle pattern, palette). These are hand-coded inline SVG components (same approach as `TrailSignPost`, `TrailSignBlaze`, etc. in Hero.tsx), ~80px, at 8-10% opacity as background accents. No external image assets.

**Mobile:**
- Stacks vertically: icon on top, text below
- Illustrations become small inline accents rather than positioned backgrounds

**Animation:**
- Each row slides in from its respective side (left rows from left, right rows from right) on scroll

### 3.6 Education → Compact Timeline

Replace full cards with a lighter, scannable format:

**Degrees:**
- Horizontal layout: `[GraduationCap icon] [Degree — Institution] ................... [Year range]` with a dotted leader between
- Details appear below on click/tap (expand/collapse, same pattern as endorsement read-more)
- Field badge renders inline after the institution name

**Certifications → Horizontal Badge Row:**
- Replace the vertical list with a horizontal flex-wrap row of certification "chips"
- Each chip: `[Award icon] [Cert name] · [Issuer]`
- Styled similar to Badge component but with the award icon integrated

This section should feel lighter — it's late in the page and visitors have limited attention.

### 3.7 Contact

The dark section with form + social links is solid. Polish only:

- **Background:** Add a slow-moving constellation/star-field animation. Small dots (1-2px) at very low opacity (5-10%) with slow random drift. CSS `@keyframes` with different animation-duration per dot. Extends the "night sky" progression from the dark Skills section.
- **Form inputs:** Upgrade focus state from `focus:ring-2 focus:ring-gold` to include a subtle glow: `focus:ring-2 focus:ring-gold focus:shadow-[0_0_12px_rgba(184,134,11,0.2)]`
- **Success animation:** Keep the paper airplane — it's delightful.

---

## 4. Mobile Experience

### 4.1 Full-Screen Navigation Overlay

Replace the current dropdown menu with an immersive overlay:

- **Background:** Full-screen `bg-forest` with the contour-line texture from the hero
- **Layout:** Centered vertically, nav links stacked with generous spacing (`gap-6`)
- **Animation:** Overlay fades in. Links stagger-animate from bottom with 50ms delay between each.
- **Compass icon:** Does a smooth 360-degree rotation on open, reverse on close
- **Close:** X button (top-right, same position as toggle) or tap outside the link area. Swipe-down gesture deferred — conflicts with browser pull-to-refresh on Android Chrome and requires non-trivial touch threshold tuning (distance, velocity, direction lock). Add as a follow-up if users request it.
- **Focus trap:** Keyboard focus cycles within the overlay while open
- **Language dropdown:** Positioned at the bottom of the overlay with clear separation

### 4.2 Scroll Progress Indicator

A thin (2px) gold line at the top of the viewport, below the navbar:

- Width represents scroll progress through the page (0% at top, 100% at bottom)
- Color: `--color-gold` with slight opacity gradient at the leading edge
- Implementation: CSS `position: fixed`, width driven by a scroll event listener updating a CSS custom property. Use `requestAnimationFrame` throttling.
- `aria-hidden="true"` — purely decorative
- `prefers-reduced-motion`: still shows (it's not animated, it tracks scroll position)

### 4.3 Floating Back-to-Top Button

Appears after scrolling past the hero section:

- **Position:** Bottom-right, `fixed`, `z-40`
- **Design:** 44px circle, `bg-gold/90 text-forest`, compass icon (reuse from navbar)
- **Show/hide:** Fade in when scroll position > hero height, fade out when scrolled back to top
- **Behavior:** Smooth scroll to `#hero`
- **Mobile safe area:** Offset from bottom by `env(safe-area-inset-bottom)` + padding
- `aria-label="Back to top"`

### 4.4 Section Scroll Snapping (Light Touch)

On mobile only (`@media (max-width: 767px)`):

- `html { scroll-snap-type: y proximity; }` — proximity (not mandatory) so it assists natural scrolling rather than hijacking it
- Each `<Section>` gets `scroll-snap-align: start`
- This creates a subtle "settling" effect when users pause between sections
- **Interaction with sticky heading:** The Experience section uses a sticky h2 on mobile (Section 3.2). Scroll snapping with `proximity` can re-settle scroll position, causing jitter with sticky elements. Mitigate by excluding sections with sticky content from snap alignment: Experience section gets `scroll-snap-align: none` on mobile. Test thoroughly on iOS Safari and Chrome Android — if the interaction is still janky, cut scroll-snap entirely (it's the lowest-value mobile change).

---

## 5. Performance

All changes follow the existing performance patterns:

- **GPU-composited animations only:** All new ambient animations use `transform` and `opacity`. No layout-triggering properties.
- **CSS animations for continuous effects:** Topographic drift, mountain sway, constellation dots, and the endorsement marquee use CSS `@keyframes`, not Framer Motion. This avoids JS overhead for always-running animations.
- **Framer Motion for entrance animations:** Keep the existing `useInView` + `m.div` pattern for scroll-triggered entrances. These fire once and stop.
- **Scroll listener performance:** The scroll progress indicator and parallax dividers share a single `requestAnimationFrame`-throttled scroll listener that writes to CSS custom properties. No React re-renders. Implementation: a `useScrollProgress` hook (new file `hooks/useScrollProgress.ts`) that attaches one `scroll` listener, writes `--scroll-progress` (0-1 normalized) and `--scroll-y` (raw px) to `document.documentElement.style`. Components read these via `var()` in their CSS/inline styles. The hook is mounted once from the root layout's client boundary.
- **Carousel performance:** CSS translateX animation for the marquee. Card duplication for seamless loop is done at render time, not dynamically.
- **Lazy boundaries:** Sections below the fold already use `useInView` with `once: true`. No changes needed.

---

## 6. Accessibility

All changes maintain or improve the existing accessibility baseline:

- **prefers-reduced-motion:** All new CSS animations include `@media (prefers-reduced-motion: reduce)` overrides (already have a global reset in globals.css). Framer Motion animations use `useReducedMotion()` hook (existing pattern).
- **Carousel:** Full ARIA carousel pattern (section 3.3 details above).
- **Focus management:** Full-screen mobile nav includes focus trap. Floating back-to-top button is keyboard accessible.
- **Touch targets:** All interactive elements maintain 44px minimum (existing pattern, enforced via `min-h-11 min-w-11`).
- **Color contrast:** New palette values maintain WCAG AA contrast ratios. The cool parchment and warm dusk variants were chosen to keep text contrast within bounds.
- **Semantic structure:** No changes to heading hierarchy. New carousel and expandable content use appropriate ARIA patterns.

---

## 7. Scope & Phasing

This is a substantial upgrade touching most sections. Recommended implementation order (each phase is independently shippable):

**Phase 1 — Foundation** (~1 day)
- Color palette additions (CSS custom properties + Section tone prop)
- Typography scale adjustments (hero h1, section h2s)
- Divider opacity increase + parallax scroll effect
- Scroll progress indicator

**Phase 2 — Hero** (~1 day)
- Topographic contour animation
- Trail path + marker contrast increase
- Mountain backdrop animation
- TaglineCycler height animation
- Headline sizing + text-shadow

**Phase 3 — Section Differentiation** (~2 days)
- About: pull-quote + focus area pills
- Experience: sticky heading, inline trail profile, detail panel click handler
- Endorsements: horizontal carousel (most complex single change)
- Skills: bar layout + contour texture
- Services: alternating row layout
- Education: compact timeline + certification chips
- Contact: constellation background + form input glow

**Phase 4 — Mobile Polish** (~1 day)
- Full-screen nav overlay
- Floating back-to-top button
- Scroll snap (proximity)

Each phase has its own feature branch and can be reviewed/shipped independently.

---

## 8. Out of Scope

- Dark mode / theme toggle (no current demand, significant effort)
- Blog / multi-page content (different project)
- Projects section content (no published projects yet — the section auto-hides correctly)
- Backend changes (contact form API, analytics, etc.)
- i18n message schema changes (the `focusAreas` pill rendering splits the existing `·`-delimited string at render time, avoiding any changes to locale JSON files or the Messages type)
- Font changes (Cormorant Garamond + Inter remain the type system)
