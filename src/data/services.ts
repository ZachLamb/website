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
      'I joined Circadence as the team was just forming, and took it upon myself to get us organized. Now we’re a model for other teams there, and we often try new processes and software first, then champion what works. I push everyone to experiment and try something new. I’ve also designed hiring processes that were adopted company-wide.',
  },
  {
    id: 'agile-delivery',
    title: 'Agile delivery',
    icon: 'repeat',
    description:
      'LLM tools have sped up how we build, so I keep adjusting how we plan. I run our sprints and retros, and we groom the backlog with Claude Code. I’m a Certified ScrumMaster, and I’ve coached a team in Scrum.',
  },
  {
    id: 'product-roadmap',
    title: 'Product and roadmap',
    icon: 'compass',
    description:
      'I work with product from discovery through delivery, and I brought in MCP tools to help with our roadmaps. I’ve built paired roadmaps that keep software and hardware teams working toward the same deliverable.',
  },
  {
    id: 'fullstack-features',
    title: 'Full-stack features',
    icon: 'code',
    description:
      'I still write code alongside the team, from the React front end through to the services behind it, including LLM-powered tools. Claude Code is part of our daily work, and we share agent configs so everyone works from the same setup.',
  },
];
