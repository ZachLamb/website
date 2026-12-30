export type ExperienceEntry = {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string[];
  techStack: string[];
  /** What the home page shows of it: one number, and a line about the work. */
  highlight?: { from?: string; figure: string; label: string; note: string };
  /** Why it ended, shown beside the dates. */
  ended?: string;
};

export const experiences: ExperienceEntry[] = [
  {
    id: 'circadence',
    company: 'Circadence',
    position: 'Lead Full-Stack Dev',
    startDate: 'Sep 2025',
    endDate: 'Present',
    description: [
      'Led three teammates in rebuilding RangeGPT’s AI canvas, which turns LLM responses into working React UI, and cut response time from 10 seconds to 5',
      'Raised the thumbs-up rate on LLM responses by 50%, using Langfuse traces and prompt evals to find and fix weak answers',
      'Built custom MCP connections that let clients securely add sensitive context to their on-premise deployments',
      'Organized a 409-item backlog into 10 Linear projects and set up the team’s first reliable sprints and retros',
      'Lead technical contact for the NTT Data Japan partnership, across two software teams and a hardware team',
      'Brought AI into the team’s engineering work: Claude Code in grooming, MCP tooling for roadmaps, shared agent configs across the team',
    ],
    techStack: [
      'React',
      'TypeScript',
      'Full-Stack Development',
      'AI/LLM',
      'Team Leadership',
      'Agile',
      'Roadmap Planning',
    ],
  },
  {
    id: 'starbucks',
    company: 'Starbucks',
    position: 'Sr. React Developer',
    startDate: 'Feb 2024',
    endDate: 'Sep 2025',
    description: [
      'Worked across teams to build a new web app for store managers, and set up the team’s agile process',
      'Shipped message reply and edit features with TypeScript, React, and GraphQL',
      'Upgraded UI libraries, raising the Lighthouse performance score from 65 to 90',
    ],
    techStack: ['TypeScript', 'React', 'GraphQL', 'Apollo Client'],
    highlight: {
      from: '65 to',
      figure: '90',
      label: 'Lighthouse performance score',
      note: 'I helped build a new web app for store managers.',
    },
  },
  {
    id: 'stellarfi',
    company: 'StellarFi',
    position: 'Senior Software Engineer',
    startDate: 'May 2023',
    endDate: 'Jan 2024',
    ended: 'Company-wide layoff',
    description: [
      'Created a new design system for a brand refresh that added roughly 100 new users per week',
      'Built an E2E testing framework that uncovered two major regression bugs in the production account-creation flow',
    ],
    techStack: ['TypeScript', 'React', 'API Development', 'E2E Testing'],
    highlight: {
      figure: '~100',
      label: 'New users a week from a brand refresh',
      note: 'I created the design system behind it. Before that, I built the feature Sana Benefits members use to choose a healthcare plan.',
    },
  },
  {
    id: 'sana-benefits',
    company: 'Sana Benefits',
    position: 'Software Engineer',
    startDate: 'Oct 2022',
    endDate: 'Feb 2023',
    ended: 'Company-wide layoff',
    description: [
      'Coached the team in Scrum',
      'Built the feature members use to choose a healthcare plan',
    ],
    techStack: ['React', 'Jest', 'SASS', 'Ruby on Rails'],
  },
  {
    id: 'purple',
    company: 'Purple',
    position: 'Senior Software Engineer',
    startDate: 'Nov 2020',
    endDate: 'Sep 2022',
    description: [
      'Built promotions for multi-million-dollar sales with Vue.js, YAML, SASS, Docker, and AWS',
      'Created the order-history feature with React, Redux, a custom REST microservice, Commerce Tools, and AWS Cognito as part of Purple’s wider customer-accounts project',
      'Built A/B tests for the cart and checkout with React, Redux, and the Google Places API',
      'Raised test coverage by 40% with Jest and React Testing Library',
    ],
    techStack: ['Vue.js', 'React', 'Redux', 'SASS', 'Docker', 'AWS', 'Commerce Tools'],
    highlight: {
      figure: '+40%',
      label: 'Test coverage',
      note: 'I built promotions for multi-million-dollar sales and created the order-history feature.',
    },
  },
  {
    id: 'regis-company',
    company: 'The Regis Company',
    position: 'Software Engineer II',
    startDate: 'Nov 2017',
    endDate: 'Nov 2020',
    description: [
      'Helped build a single-page app for award-winning corporate training, on a small cross-disciplinary startup team',
      'Cut project load times from 6 seconds to 500 ms by integrating a new Python API',
      'Refined technical requirements with clients and product owners, cutting project scope by 30% in story points',
      'Used my UX background to help design, development, and product work together, raising productivity 20% on our burndown charts',
    ],
    techStack: ['React', 'Python', 'MobX'],
    highlight: {
      from: '6 s to',
      figure: '500 ms',
      label: 'Project load time',
      note: 'I integrated a new Python API for a corporate training app.',
    },
  },
  {
    id: 'charter',
    company: 'Charter Communications',
    position: 'Web Developer (Contract)',
    startDate: 'Jul 2017',
    endDate: 'Nov 2017',
    description: [
      'Built a prototype dashboard for automating tests on telecommunications equipment using React, Redux, and Webpack',
      'Partnered with a backend engineer to wire the dashboard to live data via RethinkDB and WebSockets',
      'Ran user tests that informed the next six months of the product roadmap',
    ],
    techStack: ['React', 'Redux', 'WebSockets', 'RethinkDB'],
  },
  {
    id: 'freelance',
    company: 'Freelance Designer',
    position: 'Freelance Designer',
    startDate: 'Jan 2017',
    endDate: 'Jul 2017',
    description: [
      'Helped clients with animation and UI design',
      'Made visual assets and interactive prototypes',
    ],
    techStack: [],
  },
  {
    id: 'gogo-business-aviation',
    company: 'Gogo Business Aviation',
    position: 'UI/UX Software Engineering Intern',
    startDate: 'May 2016',
    endDate: 'Aug 2016',
    description: [
      'Built major features for a MEAN-stack app in a pair-programming team',
      'Designed the end-user interface with Product and QA',
      'Wrote end-to-end tests with Mocha.js',
    ],
    techStack: ['MongoDB', 'Express', 'Angular', 'Node.js', 'Mocha.js'],
  },
  {
    id: 'playful-computation',
    company: 'Lab for Playful Computation',
    position: 'UI/UX Developer',
    startDate: 'Sep 2015',
    endDate: 'May 2017',
    description: [
      'Developed lab website, Android app, and product website',
      'Created graphics for NSF proposals; every submitted grant was funded',
      'Led marketing for a university hackathon',
    ],
    techStack: ['Jekyll', 'HTML', 'CSS', 'jQuery', 'Android'],
  },
  {
    id: 'cu-boulder-it',
    company: 'CU Boulder IT / MCDB',
    position: 'Technical Support',
    startDate: 'Sep 2014',
    endDate: 'Apr 2016',
    description: [
      'Improved workflows for troubleshooting scientific technology',
      'Developed a lab website and built a web app tracking department printer charges',
    ],
    techStack: ['HTML', 'CSS', 'Django', 'MySQL', 'Git'],
  },
];

/** Those with a scene of their own on the home page. The latest has one too, with its words in every language; see Tally.astro. */
export const highlighted = experiences.flatMap((job) =>
  job.highlight ? [{ ...job, highlight: job.highlight }] : [],
);
