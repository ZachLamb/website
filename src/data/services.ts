export type ServiceEntry = {
  id: string;
  title: string;
  icon: string;
  description: string;
};

export const services: ServiceEntry[] = [
  {
    id: 'team-leadership',
    title: 'Team leadership',
    icon: 'users',
    description:
      'I lead the UI team at Circadence: setting frontend direction, reviewing code, and clearing blockers so engineers can ship. I’ve also designed hiring processes that were adopted company-wide.',
  },
  {
    id: 'agile-delivery',
    title: 'Agile delivery',
    icon: 'repeat',
    description:
      'I’m a Certified ScrumMaster, and I run the team’s sprint cadence, retros, and backlog.',
  },
  {
    id: 'product-roadmap',
    title: 'Product and roadmap',
    icon: 'compass',
    description:
      'I work alongside product from discovery through delivery and bring the engineering view into roadmap decisions. I’ve built dual roadmaps that keep software and hardware teams pointed at the same deliverable.',
  },
  {
    id: 'fullstack-features',
    title: 'Full-stack features',
    icon: 'code',
    description:
      'I still build. New features go from React and TypeScript on the front end through to the services behind them, including LLM-powered tools, and I bring AI tooling like Claude Code and MCP into the team’s daily workflow.',
  },
];
