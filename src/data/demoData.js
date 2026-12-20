export const DEMO_USER = {
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  role: 'Senior Frontend Engineer',
  location: 'San Francisco, CA',
  targetRole: 'Staff Frontend Engineer',
  experienceLevel: 'Senior (6+ years)',
  plan: 'Pro Workspace (Preview)',
  avatarInitials: 'AM',
  memberSince: 'March 2026',
};

export const SCORE_TREND_DATA = [
  { label: 'Oct', score: 68, match: 62 },
  { label: 'Nov', score: 74, match: 70 },
  { label: 'Dec', score: 79, match: 75 },
  { label: 'Jan', score: 83, match: 80 },
  { label: 'Feb', score: 88, match: 86 },
];

export const TOP_SKILLS_OVERVIEW = [
  { name: 'React & TypeScript', frequency: 92 },
  { name: 'System Design', frequency: 78 },
  { name: 'Tailwind CSS', frequency: 85 },
  { name: 'Node.js / APIs', frequency: 70 },
  { name: 'Testing (Vitest)', frequency: 64 },
];

export const SAMPLE_ANALYSES = [
  {
    id: 'demo-1',
    fileName: 'Alex_Morgan_Staff_Frontend_2026.pdf',
    fileSize: '412 KB',
    fileType: 'PDF',
    targetRole: 'Staff Frontend Engineer',
    analyzedAt: '2026-12-18 14:30',
    dateLabel: 'Dec 18, 2026',
    overallScore: 88,
    jdMatchPercentage: 86,
    status: 'Completed',
    isDemo: true,
    hasJobDescription: true,
    jobDescriptionExcerpt:
      'Seeking a Staff Frontend Engineer experienced in React 19, TypeScript, design systems, web performance optimization, and mentoring cross-functional product teams.',
    skillsDetected: [
      'React',
      'TypeScript',
      'JavaScript (ES6+)',
      'Tailwind CSS',
      'Next.js',
      'GraphQL',
      'Web Performance',
      'Design Systems',
      'Jest / Vitest',
      'CI/CD',
      'Accessibility (WCAG)',
      'Git',
    ],
    missingSkills: [
      'Micro-frontends Architecture',
      'Playwright E2E Testing',
      'OpenTelemetry / RUM',
      'Edge Caching',
    ],
    categoryScores: [
      { category: 'ATS Compatibility', score: 92, fullMark: 100 },
      { category: 'Keyword Match', score: 86, fullMark: 100 },
      { category: 'Impact & Metrics', score: 84, fullMark: 100 },
      { category: 'Formatting', score: 94, fullMark: 100 },
      { category: 'Clarity & Conciseness', score: 85, fullMark: 100 },
    ],
    strengths: [
      {
        title: 'Strong quantified engineering impact',
        detail:
          'Bullets consistently include measurable outcomes such as 38% LCP improvement and 45% bundle size reduction.',
      },
      {
        title: 'Clean, ATS-friendly single-column structure',
        detail:
          'Standard section headings, selectable text, and consistent date formatting ensure reliable parser extraction.',
      },
      {
        title: 'Clear technical leadership progression',
        detail:
          'Demonstrates ownership of shared UI libraries, architecture RFCs, and mentoring across 3 product squads.',
      },
    ],
    improvements: [
      {
        priority: 'High',
        title: 'Add observability & E2E testing keywords',
        detail:
          'The target role mentions Playwright and frontend telemetry (OpenTelemetry / RUM). Incorporate these where applicable.',
      },
      {
        priority: 'Medium',
        title: 'Tighten summary to 3 crisp lines',
        detail:
          'Your professional summary is currently 5 lines; trimming filler phrases will improve above-the-fold scannability.',
      },
      {
        priority: 'Low',
        title: 'Standardize link formatting in header',
        detail:
          'Include full GitHub and portfolio URLs cleanly without icon-only glyphs that some legacy ATS parsers skip.',
      },
    ],
  },
  {
    id: 'demo-2',
    fileName: 'Alex_Morgan_Product_Engineer.docx',
    fileSize: '286 KB',
    fileType: 'DOCX',
    targetRole: 'Senior Product Engineer',
    analyzedAt: '2026-12-12 10:15',
    dateLabel: 'Dec 12, 2026',
    overallScore: 81,
    jdMatchPercentage: 78,
    status: 'Completed',
    isDemo: true,
    hasJobDescription: true,
    jobDescriptionExcerpt:
      'Product-minded engineer to own end-to-end user flows from Figma prototypes to React & Node.js production services.',
    skillsDetected: [
      'React',
      'TypeScript',
      'Node.js',
      'PostgreSQL',
      'REST APIs',
      'Figma',
      'Tailwind CSS',
      'Product Analytics',
    ],
    missingSkills: ['Stripe Billing', 'Redis Caching', 'A/B Experimentation'],
    categoryScores: [
      { category: 'ATS Compatibility', score: 86, fullMark: 100 },
      { category: 'Keyword Match', score: 78, fullMark: 100 },
      { category: 'Impact & Metrics', score: 76, fullMark: 100 },
      { category: 'Formatting', score: 85, fullMark: 100 },
      { category: 'Clarity & Conciseness', score: 80, fullMark: 100 },
    ],
    strengths: [
      {
        title: 'Balanced full-stack product ownership',
        detail:
          'Highlights both frontend UI craftsmanship and backend API delivery.',
      },
      {
        title: 'Strong cross-functional collaboration signals',
        detail:
          'Clearly articulates partnership with Product Management and Design.',
      },
    ],
    improvements: [
      {
        priority: 'High',
        title: 'Quantify conversion or retention lift',
        detail:
          'Add business metrics (e.g., activation rate, checkout completion) to product launch bullets.',
      },
      {
        priority: 'Medium',
        title: 'Surface experimentation & analytics tools',
        detail:
          'Mention A/B testing frameworks or telemetry tools if you have experience with them.',
      },
    ],
  },
  {
    id: 'demo-3',
    fileName: 'Resume_General_Tech_Lead_v2.pdf',
    fileSize: '518 KB',
    fileType: 'PDF',
    targetRole: 'Frontend Tech Lead',
    analyzedAt: '2026-11-28 17:45',
    dateLabel: 'Nov 28, 2026',
    overallScore: 74,
    jdMatchPercentage: 71,
    status: 'Completed',
    isDemo: true,
    hasJobDescription: false,
    jobDescriptionExcerpt: '',
    skillsDetected: [
      'JavaScript',
      'React',
      'Redux',
      'Webpack',
      'CSS3',
      'Agile / Scrum',
      'Code Review',
    ],
    missingSkills: [
      'TypeScript',
      'Vite / Modern Bundlers',
      'System Architecture',
      'Performance Profiling',
    ],
    categoryScores: [
      { category: 'ATS Compatibility', score: 79, fullMark: 100 },
      { category: 'Keyword Match', score: 71, fullMark: 100 },
      { category: 'Impact & Metrics', score: 68, fullMark: 100 },
      { category: 'Formatting', score: 77, fullMark: 100 },
      { category: 'Clarity & Conciseness', score: 75, fullMark: 100 },
    ],
    strengths: [
      {
        title: 'Solid team coordination experience',
        detail: 'Shows experience running sprint planning and technical reviews.',
      },
    ],
    improvements: [
      {
        priority: 'High',
        title: 'Replace responsibility statements with outcomes',
        detail:
          'Phrases like "Responsible for maintaining frontend" should be rewritten with action verbs and measurable results.',
      },
      {
        priority: 'High',
        title: 'Update core stack terminology',
        detail:
          'Highlight modern TypeScript and React patterns rather than legacy tooling alone.',
      },
    ],
  },
];
