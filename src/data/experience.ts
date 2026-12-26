export type ExperienceEntry = {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string[];
  techStack: string[];
  featured: boolean;
};

export const experiences: ExperienceEntry[] = [
  {
    id: 'circadence',
    company: 'Circadence',
    position: 'Lead UI Developer',
    startDate: 'Sep 2025',
    endDate: 'Present',
    description: [
      'Led three teammates in rebuilding RangeGPT’s AI canvas, which turns LLM responses into working React UI, and cut response time from 10 seconds to 5',
      'Raised the thumbs-up rate on LLM responses by 50%, using Langfuse traces and prompt evals to find and fix weak answers',
      'Built custom MCP connections that let clients securely add sensitive context to their on-premise deployments',
      'Organized a 409-item backlog into 10 Linear projects and set up the team’s first reliable sprints and retros',
      'Serve as lead technical contact for the NTT Data Japan partnership, across two software teams and a hardware team',
      'Introduced AI-augmented engineering practices: Claude Code in grooming, MCP tooling for roadmaps, shared agent configs across the team',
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
    featured: true,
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
    featured: true,
  },
  {
    id: 'stellarfi',
    company: 'StellarFi',
    position: 'Senior Software Engineer',
    startDate: 'May 2023',
    endDate: 'Jan 2024',
    description: [
      'Pair-programmed an API and UI table with my manager to show users how their monthly membership payments were being reported to credit bureaus',
      'Created a new design system for a brand refresh that added roughly 100 new users per week',
      'Built an E2E testing framework that uncovered two major regression bugs in the production account-creation flow',
      'Started and ran biweekly retros, which led to a sprint devoted to documentation',
    ],
    techStack: ['TypeScript', 'React', 'API Development', 'E2E Testing'],
    featured: true,
  },
  {
    id: 'sana-benefits',
    company: 'Sana Benefits',
    position: 'Software Engineer',
    startDate: 'Oct 2022',
    endDate: 'Feb 2023',
    description: [
      'Acted as Agile Coach teaching Scrum practices to the team',
      'Built the feature members use to choose a healthcare plan',
      'Standardized testing to make code more reliable',
    ],
    techStack: ['React', 'Jest', 'SASS', 'Ruby on Rails'],
    featured: true,
  },
  {
    id: 'purple',
    company: 'Purple',
    position: 'Senior Software Engineer',
    startDate: 'Nov 2020',
    endDate: 'Sep 2022',
    description: [
      'Built multi-million dollar sale promotions powering major revenue events using Vue.js, YAML, SASS, Docker, and AWS',
      'Created the order-history feature with React, Redux, a custom REST microservice, Commerce Tools, and AWS Cognito as part of a larger Purple customer-accounts initiative',
      'Built A/B tests for the cart and checkout with React, Redux, and the Google Places API',
      'Raised test coverage by 40% with Jest and React Testing Library',
    ],
    techStack: ['Vue.js', 'React', 'Redux', 'SASS', 'Docker', 'AWS', 'Commerce Tools'],
    featured: false,
  },
  {
    id: 'regis-company',
    company: 'The Regis Company',
    position: 'Software Engineer II',
    startDate: 'Nov 2017',
    endDate: 'Nov 2020',
    description: [
      'Contributed to a SPA powering award-winning corporate learning experiences alongside a small cross-disciplinary startup team',
      'Cut project load times from 6 seconds to 500 ms by integrating a new Python API',
      'Met with clients alongside product owners to refine technical user requirements, reducing project scopes by 30% as measured by Agile story points',
      'Used my UX background to bridge UX, Dev, and Product teams, driving a 20% productivity increase as measured by burndown charts',
    ],
    techStack: ['React', 'Python', 'MobX'],
    featured: false,
  },
  {
    id: 'charter',
    company: 'Charter Communications',
    position: 'Web Developer (Contract)',
    startDate: 'Jul 2017',
    endDate: 'Nov 2017',
    description: [
      'Developed a prototypical dashboard for automating tests on telecommunications equipment using React, Redux, and Webpack',
      'Partnered with a backend engineer to wire the dashboard to live data via RethinkDB and WebSockets',
      'Conducted user testing that informed the product roadmap for the following six months',
    ],
    techStack: ['React', 'Redux', 'WebSockets', 'RethinkDB'],
    featured: false,
  },
  {
    id: 'freelance',
    company: 'Freelance Designer',
    position: 'Freelance Designer',
    startDate: 'Jan 2017',
    endDate: 'Jul 2017',
    description: [
      'Helped clients with animation and UI design needs',
      'Delivered polished visual assets and interactive prototypes',
    ],
    techStack: [],
    featured: false,
  },
  {
    id: 'gogo-business-aviation',
    company: 'Gogo Business Aviation',
    position: 'UI/UX Software Engineering Intern',
    startDate: 'May 2016',
    endDate: 'Aug 2016',
    description: [
      'Implemented major product features on a MEAN-stack app in a pair-programming team',
      'Collaborated with Product and QA to design the end-user interface',
      'Wrote end-to-end tests with Mocha.js',
    ],
    techStack: ['MongoDB', 'Express', 'Angular', 'Node.js', 'Mocha.js'],
    featured: false,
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
      'Led marketing efforts for a university hackathon',
    ],
    techStack: ['Jekyll', 'HTML', 'CSS', 'jQuery', 'Android'],
    featured: false,
  },
  {
    id: 'cu-boulder-it',
    company: 'CU Boulder IT / MCDB',
    position: 'Technical Support',
    startDate: 'Sep 2014',
    endDate: 'Apr 2016',
    description: [
      'Improved scientific technology troubleshooting workflows',
      'Developed a lab website and built a web app tracking department printer charges',
    ],
    techStack: ['HTML', 'CSS', 'Django', 'MySQL', 'Git'],
    featured: false,
  },
];
