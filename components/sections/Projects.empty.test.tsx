// Hide-when-empty behavior. Different vi.mock for @/data/projects than
// Projects.test.tsx — that's why the file is separate. Motion is
// mocked globally in vitest.setup.ts.

vi.mock('@/data/projects', () => ({
  projects: [],
  publishedProjects: [],
  hasPublishedProjects: false,
}));

import { renderWithLocale, enMessages } from '@/lib/test-utils';
import { Projects } from './Projects';

describe('Projects (empty)', () => {
  it('renders nothing when no projects are published', () => {
    const { container } = renderWithLocale(<Projects messages={enMessages} />);
    expect(container.firstChild).toBeNull();
  });
});
