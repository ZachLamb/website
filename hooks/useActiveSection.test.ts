import { renderHook, act } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useActiveSection } from './useActiveSection';

const SECTION_IDS = ['hero', 'about', 'experience', 'skills', 'contact'];

/** Records each observer so tests can report crossings, as the browser would. */
class FakeIntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];
  observed: Element[] = [];
  disconnected = false;
  constructor(
    public callback: IntersectionObserverCallback,
    public options?: IntersectionObserverInit,
  ) {
    FakeIntersectionObserver.instances.push(this);
  }
  observe(el: Element) {
    this.observed.push(el);
  }
  unobserve() {}
  disconnect() {
    this.disconnected = true;
  }
  takeRecords() {
    return [];
  }
}

const observer = () => FakeIntersectionObserver.instances.at(-1)!;

/** Reports that `id` started (or stopped) crossing the 35% line. */
function cross(id: string, isIntersecting = true) {
  const target = document.getElementById(id)!;
  act(() => {
    // Casts: the hook reads only target and isIntersecting, so a partial
    // entry and the fake observer stand in for the DOM types.
    observer().callback(
      [{ target, isIntersecting } as unknown as IntersectionObserverEntry],
      observer() as unknown as IntersectionObserver,
    );
  });
}

describe('useActiveSection', () => {
  beforeEach(() => {
    FakeIntersectionObserver.instances = [];
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    for (const id of SECTION_IDS) {
      const el = document.createElement('section');
      el.id = id;
      document.body.appendChild(el);
    }
  });

  afterEach(() => {
    document.querySelectorAll('section').forEach((el) => el.remove());
    vi.unstubAllGlobals();
  });

  it('starts on "hero"', () => {
    const { result } = renderHook(() => useActiveSection());
    expect(result.current).toBe('hero');
  });

  it('watches a line 35% down the viewport instead of reading layout on scroll', () => {
    renderHook(() => useActiveSection());
    expect(observer().options?.rootMargin).toBe('-35% 0px -65% 0px');
    expect(observer().observed.map((el) => el.id)).toEqual(SECTION_IDS);
  });

  it('makes the section crossing the line current', () => {
    const { result } = renderHook(() => useActiveSection());
    cross('about');
    expect(result.current).toBe('about');
    cross('skills');
    expect(result.current).toBe('skills');
  });

  it('keeps the current section when one stops crossing and none has started', () => {
    const { result } = renderHook(() => useActiveSection());
    cross('contact');
    cross('contact', false);
    expect(result.current).toBe('contact');
  });

  it('skips sections that are not rendered', () => {
    document.getElementById('skills')!.remove();
    renderHook(() => useActiveSection());
    expect(observer().observed.map((el) => el.id)).not.toContain('skills');
  });

  it('disconnects the observer on unmount', () => {
    const { unmount } = renderHook(() => useActiveSection());
    unmount();
    expect(observer().disconnected).toBe(true);
  });

  it('stays on "hero" and creates no observer when there are no sections', () => {
    document.querySelectorAll('section').forEach((el) => el.remove());
    const { result } = renderHook(() => useActiveSection());
    expect(result.current).toBe('hero');
    expect(FakeIntersectionObserver.instances).toHaveLength(0);
  });
});
