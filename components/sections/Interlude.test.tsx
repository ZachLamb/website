import { screen, within } from '@testing-library/react';
import { renderWithLocale, enMessages } from '@/lib/test-utils';
import { waypoints } from '@/lib/waypoints';
import { Interlude } from './Interlude';

describe('Interlude', () => {
  it('is a labelled section holding the trail map', () => {
    const { container } = renderWithLocale(<Interlude messages={enMessages} />);
    const section = container.querySelector('section#trail')!;
    expect(section).toHaveAttribute('aria-labelledby', 'trail-heading');
    expect(screen.getByRole('heading', { level: 2, name: 'The page as a trail' })).toHaveClass(
      'sr-only',
    );
    expect(section.querySelector('figure')).toBeInTheDocument();
  });

  it('indexes every section on the page, in order, by name', () => {
    renderWithLocale(<Interlude messages={enMessages} />);
    const legend = screen.getByRole('list', { name: 'Sections on this page' });
    const links = within(legend).getAllByRole('link');
    expect(links.map((a) => a.getAttribute('href'))).toEqual(waypoints.map((w) => w.href));
    expect(links[0]).toHaveTextContent('How I lead');
  });
});
