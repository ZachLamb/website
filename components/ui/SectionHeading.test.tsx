import { render, screen } from '@testing-library/react';
import { SectionHeading } from './SectionHeading';

describe('SectionHeading', () => {
  it('renders an h2 by default', () => {
    render(<SectionHeading>Experience</SectionHeading>);
    expect(screen.getByRole('heading', { level: 2, name: 'Experience' })).toBeInTheDocument();
  });

  it('renders an h1 when asked', () => {
    render(<SectionHeading as="h1">Privacy</SectionHeading>);
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy' })).toBeInTheDocument();
  });

  it('gives the heading the id its section is labelled by', () => {
    render(<SectionHeading sectionId="skills">Skills</SectionHeading>);
    expect(screen.getByRole('heading', { name: 'Skills' })).toHaveAttribute('id', 'skills-heading');
  });

  it('links the title to its own section for sharing', () => {
    render(<SectionHeading sectionId="skills">Skills</SectionHeading>);
    expect(screen.getByRole('link', { name: 'Skills' })).toHaveAttribute('href', '#skills');
  });

  it('does not link the title without a section id', () => {
    render(<SectionHeading>Privacy</SectionHeading>);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('renders no eyebrow, kicker or number above the title', () => {
    const { container } = render(<SectionHeading sectionId="skills">Skills</SectionHeading>);
    expect(container.children).toHaveLength(1);
    expect(container.firstElementChild?.tagName).toBe('H2');
  });

  it('uses the night palette on the night surface', () => {
    render(<SectionHeading onNight>Skills</SectionHeading>);
    expect(screen.getByRole('heading', { name: 'Skills' })).toHaveClass('text-paper');
  });
});
