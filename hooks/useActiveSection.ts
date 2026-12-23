'use client';

import { useEffect, useState } from 'react';

export const SECTION_IDS = [
  'hero',
  'about',
  'services',
  'experience',
  'projects',
  'endorsements',
  'skills',
  'education',
  'contact',
] as const;

/**
 * Returns the id of the section currently in view. Used for active nav state
 * and aria-current.
 *
 * A section is current while it crosses a line 35% of the way down the
 * viewport. An IntersectionObserver whose root is shrunk to that line reports
 * the crossings, so nothing reads layout while the page scrolls. Past the last
 * section the last one stays current.
 */
export function useActiveSection(): string {
  const [active, setActive] = useState<string>('hero');

  useEffect(() => {
    const sections = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => el !== null,
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-35% 0px -65% 0px', threshold: 0 },
    );
    for (const section of sections) observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return active;
}
