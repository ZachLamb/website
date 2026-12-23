import { render, screen, act, fireEvent } from '@testing-library/react';
import { TaglineCycler } from './TaglineCycler';

// Hoisted mock controller: tests override this before rendering.
const { motionMocks } = vi.hoisted(() => ({
  motionMocks: { useReducedMotion: vi.fn(() => false) },
}));

vi.mock('motion/react', () => {
  const factories = {
    p: ({ children, ...props }: { children: React.ReactNode }) => <p {...props}>{children}</p>,
    div: ({ children, ...props }: { children: React.ReactNode }) => (
      <div {...props}>{children}</div>
    ),
  };
  return {
    useReducedMotion: () => motionMocks.useReducedMotion(),
    AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
    motion: factories,
    m: factories,
    LazyMotion: ({ children }: { children: React.ReactNode }) => children,
    domAnimation: {},
  };
});

/** The tagline currently shown (the others are stacked beneath, hidden). */
const current = () => document.querySelector('[data-current="true"]');

const labels = { pauseLabel: 'Pause taglines', playLabel: 'Play taglines' };

describe('TaglineCycler', () => {
  beforeEach(() => {
    motionMocks.useReducedMotion.mockReturnValue(false);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the first tagline immediately', () => {
    render(<TaglineCycler taglines={['Alpha', 'Beta', 'Gamma']} intervalMs={3000} {...labels} />);
    expect(current()).toHaveTextContent('Alpha');
  });

  it('advances to the next tagline after the interval elapses', () => {
    render(<TaglineCycler taglines={['Alpha', 'Beta', 'Gamma']} intervalMs={3000} {...labels} />);
    act(() => vi.advanceTimersByTime(3000));
    expect(current()).toHaveTextContent('Beta');
  });

  it('wraps from the last back to the first', () => {
    render(<TaglineCycler taglines={['Alpha', 'Beta']} intervalMs={1000} {...labels} />);
    act(() => vi.advanceTimersByTime(1000));
    expect(current()).toHaveTextContent('Beta');
    act(() => vi.advanceTimersByTime(1000));
    expect(current()).toHaveTextContent('Alpha');
  });

  it('keeps every tagline in one grid cell, so rotating can never change its height', () => {
    // The regression this guards: the cycler used to swap one <p> for
    // another, so a longer tagline grew the hero and pushed the page down.
    render(<TaglineCycler taglines={['Alpha', 'Beta', 'Gamma']} intervalMs={1000} {...labels} />);
    const region = screen.getByRole('region');
    expect(region).toHaveClass('grid');
    const lines = region.querySelectorAll('p');
    expect(lines).toHaveLength(3);
    for (const line of lines) expect(line).toHaveClass('col-start-1', 'row-start-1');
    act(() => vi.advanceTimersByTime(1000));
    expect(region.querySelectorAll('p')).toHaveLength(3);
  });

  it('hides the taglines that are not showing from assistive tech', () => {
    render(<TaglineCycler taglines={['Alpha', 'Beta', 'Gamma']} intervalMs={1000} {...labels} />);
    expect(screen.getByText('Alpha')).not.toHaveAttribute('aria-hidden');
    expect(screen.getByText('Beta')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('Gamma')).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders ALL taglines as a plain list when reduced motion is preferred', () => {
    motionMocks.useReducedMotion.mockReturnValue(true);
    render(<TaglineCycler taglines={['Alpha', 'Beta', 'Gamma']} intervalMs={1000} {...labels} />);
    // All three are readable — reduced-motion users get the full message
    // statically instead of being trapped on whichever variant is on screen.
    for (const text of ['Alpha', 'Beta', 'Gamma']) {
      expect(screen.getByText(text)).not.toHaveAttribute('aria-hidden');
      expect(screen.getByText(text)).not.toHaveClass('opacity-0');
    }
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('does not cycle when only a single tagline is provided', () => {
    render(<TaglineCycler taglines={['Only one']} intervalMs={500} {...labels} />);
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByText('Only one')).toBeInTheDocument();
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('keeps aria-live off while rotating, so screen readers are not interrupted every few seconds', () => {
    render(<TaglineCycler taglines={['Alpha', 'Beta']} intervalMs={1000} {...labels} />);
    const region = screen.getByRole('region');
    expect(region).toHaveAttribute('aria-live', 'off');
    expect(region).toHaveAttribute('aria-atomic', 'true');
    expect(region).toHaveAttribute('aria-roledescription', 'rotating tagline');
  });

  it('stops rotating when the Pause button is pressed and starts again on Play (WCAG 2.2.2)', () => {
    render(<TaglineCycler taglines={['Alpha', 'Beta']} intervalMs={1000} {...labels} />);
    fireEvent.click(screen.getByRole('button', { name: 'Pause taglines' }));
    // Move focus away so only the button's stopped state holds the rotation.
    act(() => (document.activeElement as HTMLElement | null)?.blur());
    act(() => vi.advanceTimersByTime(3000));
    expect(current()).toHaveTextContent('Alpha');
    expect(screen.getByRole('region')).toHaveAttribute('aria-live', 'polite');

    fireEvent.click(screen.getByRole('button', { name: 'Play taglines' }));
    act(() => (document.activeElement as HTMLElement | null)?.blur());
    act(() => vi.advanceTimersByTime(1000));
    expect(current()).toHaveTextContent('Beta');
  });

  it('labels the button by the action it takes, without aria-pressed', () => {
    render(<TaglineCycler taglines={['Alpha', 'Beta']} intervalMs={1000} {...labels} />);
    const button = screen.getByRole('button', { name: 'Pause taglines' });
    expect(button).not.toHaveAttribute('aria-pressed');
    expect(button).toHaveAttribute('type', 'button');
  });

  it('pauses while the button has keyboard focus and resumes on blur', () => {
    render(<TaglineCycler taglines={['Alpha', 'Beta']} intervalMs={1000} {...labels} />);
    const button = screen.getByRole('button', { name: 'Pause taglines' });

    act(() => button.focus());
    act(() => vi.advanceTimersByTime(2000));
    expect(current()).toHaveTextContent('Alpha');

    act(() => button.blur());
    act(() => vi.advanceTimersByTime(1000));
    expect(current()).toHaveTextContent('Beta');
  });

  it('applies className to the tagline region and controlClassName to the button', () => {
    render(
      <TaglineCycler
        taglines={['A', 'B']}
        intervalMs={1000}
        className="my-custom-class"
        controlClassName="my-button-class"
        {...labels}
      />,
    );
    expect(screen.getByRole('region')).toHaveClass('my-custom-class');
    expect(screen.getByRole('button')).toHaveClass('my-button-class');
  });
});
