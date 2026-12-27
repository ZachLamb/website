export type Skill = {
  name: string;
  /** Left out for practices, where a count of years says little. */
  years?: number;
  /** The few to name first, with their years drawn. */
  main?: true;
};

export type SkillCategory = {
  id: string;
  name: string;
  skills: Skill[];
};

/**
 * Skills with years of professional experience (derived from work history).
 * Update years as your experience grows.
 */
export const skillCategories: SkillCategory[] = [
  {
    id: 'practices',
    name: 'Leadership and practices',
    skills: [
      { name: 'Agile/Scrum' },
      { name: 'Product Management' },
      { name: 'Cross-functional Leadership' },
      { name: 'Product Design' },
      { name: 'UI/UX' },
      { name: 'E2E Testing' },
      { name: 'AI/LLM Integration' },
    ],
  },
  {
    id: 'frontend',
    name: 'Frontend',
    skills: [
      { name: 'React', years: 8, main: true },
      { name: 'TypeScript', years: 4, main: true },
      { name: 'Next.js', years: 2 },
      { name: 'Vue.js', years: 2 },
      { name: 'GraphQL', years: 2, main: true },
      { name: 'Redux', years: 2 },
      { name: 'HTML/CSS', years: 10 },
      { name: 'SASS', years: 3 },
      { name: 'Tailwind CSS', years: 3 },
    ],
  },
  {
    id: 'backend',
    name: 'Backend',
    skills: [
      { name: 'Ruby on Rails', years: 1 },
      { name: 'Python', years: 3, main: true },
      { name: 'Django', years: 2 },
      { name: 'Node.js', years: 4, main: true },
    ],
  },
  {
    id: 'tools-infrastructure',
    name: 'Tools and infrastructure',
    skills: [
      { name: 'Docker', years: 2 },
      { name: 'AWS', years: 2, main: true },
      { name: 'Git', years: 10 },
      { name: 'Jest', years: 3 },
      { name: 'Cypress', years: 1 },
      { name: 'Webpack', years: 3 },
    ],
  },
];

/** Max years used for bar scale (for consistent infographic proportions) */
export const maxYearsForScale = 10;
