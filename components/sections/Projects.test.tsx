// Motion is mocked globally in vitest.setup.ts.

// Mock the projects data source so these tests stay decoupled from whatever
// state data/projects.ts is in. The site auto-hides the section when nothing
// is published, so the real export is empty by default — but the component's
// happy-path rendering still needs assertions.
vi.mock('@/data/projects', () => {
  const fixtures = [
    {
      id: 'fixture-alpha',
      title: 'Fixture Alpha',
      tagline: 'A test project for component rendering',
      stack: ['React', 'TypeScript'],
      links: { live: 'https://example.com/alpha', repo: 'https://github.com/example/alpha' },
      description: 'A test project description used in component tests.',
      published: true,
    },
    {
      id: 'fixture-beta',
      title: 'Fixture Beta',
      tagline: 'Second test project',
      stack: ['Node.js'],
      links: { repo: 'https://github.com/example/beta' },
      description: 'Another test project description.',
      published: true,
    },
  ];
  return {
    projects: fixtures,
    publishedProjects: fixtures,
    hasPublishedProjects: true,
  };
});

import { screen } from '@testing-library/react';
import { renderWithLocale, enMessages } from '@/lib/test-utils';
import { Projects } from './Projects';
import { publishedProjects } from '@/data/projects';

describe('Projects (with fixtures)', () => {
  it('renders the "Selected Work" heading', () => {
    renderWithLocale(<Projects messages={enMessages} />);
    expect(screen.getByText('Selected Work')).toBeInTheDocument();
  });

  it('renders every published project by title', () => {
    renderWithLocale(<Projects messages={enMessages} />);
    for (const project of publishedProjects) {
      expect(screen.getByText(project.title)).toBeInTheDocument();
    }
  });

  it('renders every published project tagline', () => {
    renderWithLocale(<Projects messages={enMessages} />);
    for (const project of publishedProjects) {
      expect(screen.getByText(project.tagline)).toBeInTheDocument();
    }
  });

  it('renders live links (opening in a new tab) when present', () => {
    renderWithLocale(<Projects messages={enMessages} />);
    const withLive = publishedProjects.filter((p) => p.links.live);
    const liveLinks = screen.queryAllByRole('link', { name: /live/i });
    expect(liveLinks.length).toBe(withLive.length);
    for (const link of liveLinks) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    }
  });

  it('renders repo links (opening in a new tab) when present', () => {
    renderWithLocale(<Projects messages={enMessages} />);
    const withRepo = publishedProjects.filter((p) => p.links.repo);
    const repoLinks = screen.queryAllByRole('link', { name: /repo/i });
    expect(repoLinks.length).toBe(withRepo.length);
    for (const link of repoLinks) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
    }
  });

  it('has the projects section id', () => {
    const { container } = renderWithLocale(<Projects messages={enMessages} />);
    expect(container.querySelector('#projects')).toBeInTheDocument();
  });
});
