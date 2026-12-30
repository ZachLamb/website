export type SkillCategory = {
  id: string;
  name: string;
  skills: string[];
};

/** Only what is in use now or worth an interview question, newest work first. The resume has the older tools. */
export const skillCategories: SkillCategory[] = [
  {
    id: 'ai',
    name: 'AI and LLMs',
    skills: ['Frontier models', 'Prompt evals', 'Langfuse', 'MCP', 'Claude Code', 'Agent configs'],
  },
  {
    id: 'frontend',
    name: 'Frontend',
    skills: ['React', 'TypeScript', 'Vite', 'GraphQL', 'Tailwind CSS', 'Design systems'],
  },
  {
    id: 'backend-cloud',
    name: 'Backend and cloud',
    skills: ['Azure', 'Google Cloud', 'AWS', 'Docker', 'Node.js', 'Python'],
  },
  {
    id: 'quality',
    name: 'Testing and performance',
    skills: ['Playwright', 'Jest', 'End-to-end testing', 'Lighthouse'],
  },
  {
    id: 'leadership',
    name: 'Leadership',
    skills: ['Agile and Scrum', 'Roadmaps', 'Hiring processes', 'Cross-team delivery'],
  },
];
