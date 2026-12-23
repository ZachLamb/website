import { screen } from '@testing-library/react';
import { renderWithLocale, enMessages } from '@/lib/test-utils';
import { About } from './About';

describe('About', () => {
  it('renders the "How I lead" heading', () => {
    renderWithLocale(<About messages={enMessages} />);
    expect(screen.getByRole('heading', { level: 2, name: 'How I lead' })).toBeInTheDocument();
  });

  it('keeps years and industries in the reading column, leaving the backlog figure and CSM to their own sections', () => {
    renderWithLocale(<About messages={enMessages} />);
    expect(screen.getByText('10+')).toBeInTheDocument();
    expect(screen.getByText(/Years Building/)).toBeInTheDocument();
    expect(screen.queryByText('409→10')).not.toBeInTheDocument();
    expect(screen.queryByText('CSM')).not.toBeInTheDocument();
  });

  it('lists the four practices as terms and descriptions, not a card grid', () => {
    renderWithLocale(<About messages={enMessages} />);
    expect(screen.getByRole('heading', { level: 3, name: 'What I do' })).toBeInTheDocument();
    const terms = document.querySelectorAll('dl dt');
    expect(terms).toHaveLength(4);
    expect(terms[0]).toHaveTextContent('Team Leadership');
  });

  it('renders bio text mentioning the Lead UI Developer title', () => {
    renderWithLocale(<About messages={enMessages} />);
    expect(screen.getByText(/Lead UI Developer/)).toBeInTheDocument();
  });

  it('has the about section id', () => {
    const { container } = renderWithLocale(<About messages={enMessages} />);
    expect(container.querySelector('#about')).toBeInTheDocument();
  });

  it('renders pull-quote and personal note', () => {
    renderWithLocale(<About messages={enMessages} />);
    expect(screen.getByText(/I'm the Lead UI Developer at Circadence/)).toBeInTheDocument();
    expect(screen.getByText(/Oreo debate/)).toBeInTheDocument();
  });

  it('does not use aria-label on non-interactive paragraph elements', () => {
    renderWithLocale(<About messages={enMessages} />);
    const paragraphs = document.querySelectorAll('p[aria-label]');
    expect(paragraphs).toHaveLength(0);
  });
});
