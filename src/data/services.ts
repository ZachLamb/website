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
      'I review the team’s code and clear blockers so engineers can ship. I’ve also designed hiring processes that were adopted company-wide.',
  },
  {
    id: 'agile-delivery',
    title: 'Agile delivery',
    icon: 'repeat',
    description:
      'I run sprints, retros, and the backlog, and I’m always looking for tools and processes that help my team move faster. I brought Claude Code and MCP into our daily work. I’m a Certified ScrumMaster, and I’ve coached a team in Scrum.',
  },
  {
    id: 'product-roadmap',
    title: 'Product and roadmap',
    icon: 'compass',
    description:
      'I work with product from discovery through delivery. I’ve built paired roadmaps that keep software and hardware teams working toward the same deliverable.',
  },
  {
    id: 'fullstack-features',
    title: 'Full-stack features',
    icon: 'code',
    description:
      'I build features from the React front end through to the services behind them, including LLM-powered tools.',
  },
];
