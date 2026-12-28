export type SkillCategory = {
  id: string;
  name: string;
  skills: string[];
  /** Where it was used, or how. */
  note?: string;
};

/** Only what is in use now or worth an interview question, newest work first. The resume has the older tools. */
export const skillCategories: SkillCategory[] = [
  {
    id: 'ai',
    name: 'AI and LLMs',
    skills: ['Frontier models', 'Prompt evals', 'Langfuse', 'MCP', 'Claude Code', 'Agent configs'],
    note: 'I experiment with every major frontier model I can get my hands on, and I’m always looking for new skills to improve what I get out of them.',
  },
  {
    id: 'frontend',
    name: 'Frontend',
    skills: ['React', 'TypeScript', 'Vite', 'GraphQL', 'Tailwind CSS', 'Design systems'],
    note: 'React since 2017, most recently for an AI canvas that turns LLM responses into working UI.',
  },
  {
    id: 'backend-cloud',
    name: 'Backend and cloud',
    skills: ['Azure', 'Google Cloud', 'AWS', 'Docker', 'Node.js', 'Python'],
    note: 'Mostly Azure today, with Google Cloud for some environments and for offline, air-gapped deployments.',
  },
  {
    id: 'quality',
    name: 'Testing and performance',
    skills: ['Playwright', 'Jest', 'End-to-end testing', 'Lighthouse'],
    note: 'Built an end-to-end testing framework at StellarFi that caught two major bugs in account creation.',
  },
  {
    id: 'leadership',
    name: 'Leadership',
    skills: ['Agile and Scrum', 'Roadmaps', 'Hiring processes', 'Cross-team delivery'],
    note: 'Currently across two software teams and a hardware team, for our partnership with NTT Data Japan.',
  },
];
