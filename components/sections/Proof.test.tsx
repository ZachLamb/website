import { screen } from '@testing-library/react';
import { renderWithLocale, enMessages } from '@/lib/test-utils';
import { experiences } from '@/data/experience';
import { Proof } from './Proof';

describe('Proof', () => {
  it('renders the "Before and after" heading on the night surface', () => {
    const { container } = renderWithLocale(<Proof messages={enMessages} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Before and after' })).toBeInTheDocument();
    expect(container.querySelector('#proof')).toHaveAttribute('data-surface', 'night');
  });

  it('shows the backlog before and after as a matched pair at one scale', () => {
    renderWithLocale(<Proof messages={enMessages} />);
    const before = screen.getByText('409');
    const after = screen.getByText('10');
    expect(before.className.replace('text-paper/55', '')).toBe(
      after.className.replace('text-blaze-bright', ''),
    );
    expect(screen.getByText('backlog items')).toBeInTheDocument();
    expect(screen.getByText('structured projects in Linear')).toBeInTheDocument();
  });

  it('uses the figures from the Circadence role, not new claims', () => {
    const circadence = experiences.find((e) => e.id === 'circadence')!;
    expect(circadence.description.join(' ')).toMatch(
      /409 backlog items into 10 structured Linear projects/,
    );
  });
});
