import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithLocale } from '@/lib/test-utils';
import { experiences } from '@/data/experience';
import { Experience } from './Experience';

describe('Experience', () => {
  it('renders "Experience" heading', () => {
    renderWithLocale(<Experience />);
    expect(screen.getByRole('heading', { level: 2, name: 'Experience' })).toBeInTheDocument();
  });

  it('renders 4 featured company names by default', () => {
    renderWithLocale(<Experience />);
    const featured = ['Circadence', 'Starbucks', 'StellarFi', 'Sana Benefits'];
    for (const company of featured) {
      expect(screen.getAllByText(company).length).toBeGreaterThanOrEqual(1);
    }
    expect(screen.queryByText('Purple')).not.toBeInTheDocument();
    expect(screen.getByText(/View full trail history/)).toBeInTheDocument();
  });

  it('renders the tenure note explaining the short Sana/StellarFi stints', () => {
    renderWithLocale(<Experience />);
    expect(
      screen.getByText(/Sana Benefits and StellarFi both ended in company-wide layoffs/),
    ).toBeInTheDocument();
  });

  it('leads each card with the role as its heading', () => {
    renderWithLocale(<Experience />);
    expect(
      screen.getByRole('heading', { level: 3, name: 'Lead UI Developer' }),
    ).toBeInTheDocument();
  });

  it('leads each row with one outcome and keeps the rest behind a native disclosure', () => {
    renderWithLocale(<Experience />);
    const entry = experiences.find((e) => e.id === 'circadence')!;
    const row = screen.getByTestId('experience-card-circadence');
    const outcome = within(row).getByText(entry.description[0]);
    expect(outcome.closest('details')).toBeNull();
    const details = row.querySelector('details')!;
    expect(details).not.toHaveAttribute('open');
    expect(within(details).getByText('Details')).toBeInTheDocument();
    expect(details.querySelectorAll('ul')[0].querySelectorAll('li')).toHaveLength(
      entry.description.length - 1,
    );
  });

  it('has the experience section id', () => {
    const { container } = renderWithLocale(<Experience />);
    expect(container.querySelector('#experience')).toBeInTheDocument();
  });

  it('does not render manual bullet characters in list items', () => {
    renderWithLocale(<Experience />);
    const listItems = document.querySelectorAll('li');
    listItems.forEach((li) => {
      expect(li.textContent).not.toMatch(/^[•·‣▪]\s/);
    });
  });

  it('renders each featured entry exactly once, as a row of one ruled index', () => {
    const { container } = renderWithLocale(<Experience />);
    const featured = experiences.filter((e) => e.featured);
    for (const entry of featured) {
      expect(screen.getAllByTestId(`experience-card-${entry.id}`)).toHaveLength(1);
    }
    const index = screen.getByTestId(`experience-card-${featured[0].id}`).closest('ol')!;
    expect(index.children).toHaveLength(featured.length);
    expect(container.querySelector('[data-waypoint-number]')).toBeNull();
  });

  it('has no right-aligned prose', () => {
    const { container } = renderWithLocale(<Experience />);
    expect(container.querySelector('.text-right')).toBeNull();
  });

  it('shows every bullet and tech badge of a role', () => {
    renderWithLocale(<Experience />);
    const entry = experiences.find((e) => e.id === 'circadence')!;
    for (const item of entry.description) {
      expect(screen.getByText(item)).toBeInTheDocument();
    }
    const card = screen.getByTestId('experience-card-circadence');
    for (const tech of entry.techStack) {
      expect(within(card).getByText(tech)).toBeInTheDocument();
    }
  });

  it('opens and closes the earlier roles from a button that reports its state', async () => {
    const user = userEvent.setup();
    renderWithLocale(<Experience />);
    const toggle = screen.getByRole('button', { name: /View full trail history/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    // The region it controls exists before it is opened.
    expect(document.getElementById(toggle.getAttribute('aria-controls')!)).toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByText('Purple').length).toBeGreaterThanOrEqual(1);

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Purple')).not.toBeInTheDocument();
  });
});
