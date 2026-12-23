'use client';

import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { cn } from '@/lib/utils';
import { usePrefersReducedMotion } from '@/hooks/useHydrated';

type Props = {
  taglines: readonly string[];
  intervalMs?: number;
  className?: string;
  /** Accessible names for the stop/start button, already translated. */
  pauseLabel: string;
  playLabel: string;
  /** Classes for the stop/start button (focus ring colours depend on the surface). */
  controlClassName?: string;
};

/**
 * Cycles through a list of taglines with a cross-fade.
 *
 * Every tagline is rendered at once, stacked in a single grid cell, and
 * only the current one is visible. The cell is therefore always as tall as
 * the longest line, so rotating never changes the height of the hero. (It
 * used to: a tagline that wrapped to an extra line pushed the whole page
 * down, and iOS Safari, which has no scroll anchoring, moved whatever the
 * reader was looking at further down the page every few seconds.)
 *
 * - A visible Pause/Play button stops the rotation (WCAG 2.2.2 Pause,
 *   Stop, Hide). Reduced motion doesn't replace it: people who haven't set
 *   that preference still need a way to stop the motion.
 * - Hover, and focus anywhere inside (including the button), also pause it
 *   for as long as they last.
 * - Respects prefers-reduced-motion: renders ALL variants as a plain list
 *   instead of cycling, so the full message is reachable without waiting
 *   through animation the user opted out of.
 * - aria-live is "off" while the lines rotate on their own, so a screen
 *   reader isn't interrupted every few seconds, and "polite" once stopped.
 *   The hidden lines are aria-hidden so only the current one is read.
 * - A single-entry list also renders statically (no interval, no aria-live).
 */
export function TaglineCycler({
  taglines,
  intervalMs = 6000,
  className,
  pauseLabel,
  playLabel,
  controlClassName,
}: Props) {
  // False until hydrated: the server always renders the cycling markup, and
  // the plain list replaces it once the preference is known.
  const prefersReducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  // Hover or focus: a temporary pause that ends when the pointer or focus leaves.
  const [held, setHeld] = useState(false);
  // The button: stays stopped until the reader starts it again.
  const [stopped, setStopped] = useState(false);
  const rotating = !held && !stopped;

  useEffect(() => {
    if (prefersReducedMotion || !rotating || taglines.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % taglines.length);
    }, intervalMs);
    return () => clearInterval(id);
  }, [intervalMs, rotating, prefersReducedMotion, taglines.length]);

  const safeIndex = Math.min(index, Math.max(0, taglines.length - 1));

  if (prefersReducedMotion || taglines.length <= 1) {
    return (
      <div className={className}>
        {taglines.map((t, i) => (
          <p key={i} className={i > 0 ? 'mt-2' : undefined}>
            {t}
          </p>
        ))}
      </div>
    );
  }

  return (
    <div
      className="flex items-start gap-2"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      <div
        className={cn('grid min-w-0', className)}
        role="region"
        aria-roledescription="rotating tagline"
        aria-live={stopped ? 'polite' : 'off'}
        aria-atomic="true"
      >
        {taglines.map((t, i) => {
          const current = i === safeIndex;
          return (
            <p
              key={i}
              aria-hidden={current ? undefined : true}
              data-current={current}
              className={cn(
                'col-start-1 row-start-1 transition-opacity duration-500',
                current ? 'opacity-100' : 'opacity-0',
              )}
            >
              {t}
            </p>
          );
        })}
      </div>
      <button
        type="button"
        // The label switches between Pause and Play, so no aria-pressed:
        // a pressed "Play" button would read as the opposite of its state.
        aria-label={stopped ? playLabel : pauseLabel}
        title={stopped ? playLabel : pauseLabel}
        onClick={() => setStopped((s) => !s)}
        className={cn(
          'flex min-h-11 min-w-11 shrink-0 touch-manipulation items-center justify-center rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none',
          controlClassName,
        )}
      >
        {stopped ? (
          <Play aria-hidden="true" className="h-4 w-4" />
        ) : (
          <Pause aria-hidden="true" className="h-4 w-4" />
        )}
      </button>
    </div>
  );
}
