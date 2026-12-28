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
    title: 'Full-stack and cloud',
    icon: 'code',
    description:
      'I build across the whole product: the React front end, the backend services and LLM tools behind it, and the cloud architecture it runs on. I also work on our air-gapped deployments, where everything has to run with no internet connection. Claude Code is part of our daily work, and we share agent configs so everyone works from the same setup.',
  },
  {
    id: 'ai-approach',
    title: 'How I use AI',
    icon: 'pencil',
    description:
      'Tech has changed, and I’ve changed how I work with it. My rule for LLMs is to use them but be skeptical of them. I write my own idea or draft first, then have an LLM edit and improve it. That habit comes from reading research on AI, including a 2026 study called “Think First, ChatGPT Later.”',
  },
];
