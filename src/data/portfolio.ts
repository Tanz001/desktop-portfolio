import type {
  EducationItem,
  ExperienceItem,
  ProjectItem,
  SkillGroup,
  TrackItem,
} from '../types/os';

export const PORTFOLIO = {
  name: 'Tanzeel Qaiser',
  firstName: 'Tanzeel',
  handle: 'tanzeel',
  osName: 'TanzOS',
  osVersion: 'v1.0',
  title: 'Software Engineer',
  rotatingTitles: [
    'Software Engineer',
    'Full-Stack Developer',
    'Problem Solver',
    'UI Craftsperson',
  ],
  location: 'Lahore, Pakistan',
  city: 'Lahore',
  country: 'Pakistan',
  cityCoords: {
    latitude: 31.5204,
    longitude: 74.3587,
  },
  born: '14 August 2001',
  age: 24,
  yearsExperience: 4,
  email: 'tanzeel.qaiser@tanzos.dev',
  github: 'https://github.com/tanzeelqaiser',
  linkedin: 'https://linkedin.com/in/tanzeelqaiser',
  resumePath: '/resume.pdf',
  desktopTagline: "Tanzeel's little corner of the internet </>",
  bio: "I'm a full-stack software engineer obsessed with fast web apps, resilient backend systems, and interfaces that feel genuinely alive. I love turning gnarly engineering problems into clean, tactile products that people actually enjoy using. When I'm not shipping TypeScript or tuning SQL queries, I'm tinkering with retro UI systems and over-engineering my desk setup.",
  originStory:
    'It started in high school when I tried to mod a browser game and accidentally broke my family laptop for an entire weekend. Fixing it hooked me on how software works under the hood—and four years of production systems later, I still chase that exact same spark.',

  photos: {
    portrait: '/src/assets/images/tanzeel_portrait_1796309272461.jpg',
    portraitCaption: "• that's me :)",
    workstation: '/src/assets/images/tanzeel_workstation_1796309271468.jpg',
    workstationCaption: '• where the magic (and bugs) happen',
  },

  education: [
    {
      degree: 'B.S. Computer Science',
      institution: 'FAST-NUCES, Lahore',
      year: '2019 – 2023',
      note: "Dean's List · Distributed Systems & HCI",
    },
    {
      degree: 'M.S. Distributed Systems',
      institution: 'Next Chapter',
      year: 'Coming Soon',
      note: 'Exploring part-time research & systems engineering',
      comingSoon: true,
    },
  ] as EducationItem[],

  experience: [
    {
      hash: 'a4f92c1',
      role: 'Senior Full-Stack Engineer',
      company: 'Northstar Labs',
      start: '2024',
      end: 'Present',
      branch: 'main',
      summary:
        'Leading core web architecture in React, TypeScript, and Node.js; cut dashboard p95 load latency by 54% across 80k monthly active users.',
    },
    {
      hash: '8c31e07',
      role: 'Software Engineer',
      company: 'KiteStack Cloud',
      start: '2022',
      end: '2024',
      branch: 'feat/cloud-ui',
      summary:
        'Built real-time deployment pipelines, PostgreSQL telemetry ingestion workers, and a shared accessible component library.',
    },
    {
      hash: '5d10b4a',
      role: 'Junior Frontend Engineer',
      company: 'PixelForge Studio',
      start: '2021',
      end: '2022',
      branch: 'feat/design-sys',
      summary:
        'Shipped interactive data visualizations and responsive client portals with strict WCAG AA accessibility standards.',
    },
    {
      hash: '1e77a09',
      role: 'Software Engineering Intern',
      company: 'Devsinc Lahore',
      start: '2021',
      end: '2021',
      branch: 'init',
      summary:
        'Automated end-to-end QA workflows and contributed REST API endpoints in Express and Python.',
    },
  ] as ExperienceItem[],

  skills: [
    {
      category: 'Frontend',
      items: [
        { name: 'TypeScript', level: 95 },
        { name: 'React / Next.js', level: 94 },
        { name: 'Tailwind CSS', level: 92 },
        { name: 'Framer Motion', level: 88 },
      ],
    },
    {
      category: 'Backend',
      items: [
        { name: 'Node.js / Express', level: 91 },
        { name: 'Python / FastAPI', level: 84 },
        { name: 'PostgreSQL', level: 88 },
        { name: 'Redis / GraphQL', level: 80 },
      ],
    },
    {
      category: 'DevOps',
      items: [
        { name: 'Docker', level: 86 },
        { name: 'AWS (EC2 / S3 / Lambda)', level: 82 },
        { name: 'GitHub Actions CI/CD', level: 89 },
        { name: 'Linux / Bash', level: 87 },
      ],
    },
    {
      category: 'Tools',
      items: [
        { name: 'Git', level: 94 },
        { name: 'VS Code / Neovim', level: 92 },
        { name: 'Figma', level: 83 },
        { name: 'Playwright / Vitest', level: 85 },
      ],
    },
  ] as SkillGroup[],

  toolkit: [
    { id: 'typescript', name: 'TypeScript', color: '#3178C6' },
    { id: 'react', name: 'React', color: '#149ECA' },
    { id: 'nodejs', name: 'Node.js', color: '#3C873A' },
    { id: 'python', name: 'Python', color: '#3776AB' },
    { id: 'postgresql', name: 'PostgreSQL', color: '#336791' },
    { id: 'docker', name: 'Docker', color: '#2496ED' },
    { id: 'git', name: 'Git', color: '#F05032' },
    { id: 'aws', name: 'AWS', color: '#FF9900' },
    { id: 'vscode', name: 'VS Code', color: '#007ACC' },
    { id: 'figma', name: 'Figma', color: '#A259FF' },
  ],

  projects: [
    {
      id: 'pulseboard',
      slug: 'pulseboard',
      title: 'PulseBoard',
      tagline: 'Real-time deployment observability and latency analytics for engineering teams.',
      description:
        'A high-contrast mission dashboard that aggregates CI/CD deploys, API throughput, and error budgets into a calm, sub-second interface built for on-call engineers.',
      category: 'Web Apps',
      tech: ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'WebSockets'],
      features: [
        'Sub-200ms streaming deployment health timelines with rollback triggers',
        'Zero-config GitHub Actions webhook ingestion and commit diff correlation',
        'Keyboard-first command palette for filtering services and log streams',
      ],
      caseStudy: {
        challenge:
          'Engineering teams were juggling four noisy monitoring tabs during production releases, slowing incident triage.',
        architecture:
          'Built a PostgreSQL Timescale-style rollup pipeline paired with WebSocket delta frames and virtualized React log tables.',
        outcome:
          'Reduced mean time to detect broken deploys from 11 minutes to under 90 seconds across 14 microservices.',
      },
      image: '/src/assets/images/project_pulseboard_1796309274060.jpg',
      color: '#2F5DFF',
      liveUrl: 'https://pulseboard.tanzos.dev',
      githubUrl: 'https://github.com/tanzeelqaiser/pulseboard',
      year: '2025',
    },
    {
      id: 'pocketledger',
      slug: 'pocketledger',
      title: 'PocketLedger',
      tagline: 'Offline-first expense splitting and group cashflow tracker for roommates & trips.',
      description:
        'A snappy mobile companion that makes splitting rent, groceries, and travel costs painless—complete with debt-simplification graphs and instant receipt breakdowns.',
      category: 'Mobile',
      tech: ['React Native', 'TypeScript', 'SQLite', 'Expo', 'Tailwind'],
      features: [
        'Minimum-transfer graph algorithm that simplifies multi-person group debts',
        'Offline-first local SQLite storage with conflict-free cloud sync',
        'One-tap multi-currency conversion for international group travel',
      ],
      caseStudy: {
        challenge:
          'Existing split-expense apps stalled on flaky travel Wi-Fi and cluttered simple entries behind ads and upsells.',
        architecture:
          'Designed an optimistic local-first ledger using CRDT timestamps so expenses save instantaneously offline.',
        outcome:
          'Used by 1,200+ beta users with a 99.7% crash-free session rate and sub-40ms cold interaction response.',
      },
      image: '/src/assets/images/project_pocketledger_1796309273167.jpg',
      color: '#17A589',
      liveUrl: 'https://pocketledger.tanzos.dev',
      githubUrl: 'https://github.com/tanzeelqaiser/pocketledger',
      year: '2024',
    },
    {
      id: 'codelens',
      slug: 'codelens',
      title: 'CodeLens AI',
      tagline: 'Interactive codebase dependency graph & automated PR architecture reviewer.',
      description:
        'Visualizes complex TypeScript and Python repositories as navigable dependency graphs while surfacing circular imports, hot-path bottlenecks, and architectural drift on pull requests.',
      category: 'AI / ML',
      tech: ['Python', 'FastAPI', 'TypeScript', 'Tree-sitter', 'Canvas'],
      features: [
        'AST-powered static graph extraction across 50k+ LOC monorepos in seconds',
        'Contextual PR annotations highlighting breaking downstream impacts',
        'Interactive zoomable canvas showing cyclomatic complexity hotspots',
      ],
      caseStudy: {
        challenge:
          'Onboarding engineers spent weeks tracing hidden cross-module side effects before shipping safe refactors.',
        architecture:
          'Combined Tree-sitter AST parsing in Python with an incremental graph index and hardware-accelerated Canvas renderer.',
        outcome:
          'Cut architecture review turnaround by 42% and caught 30+ circular dependency regressions prior to merge.',
      },
      image: '/src/assets/images/project_codelens_1796309277638.jpg',
      color: '#F2A93B',
      liveUrl: 'https://codelens.tanzos.dev',
      githubUrl: 'https://github.com/tanzeelqaiser/codelens-ai',
      year: '2025',
    },
    {
      id: 'gridkit',
      slug: 'gridkit',
      title: 'GridKit UI',
      tagline: 'Zero-dependency tactile neo-brutalist React primitives & layout engine.',
      description:
        'An open-source React and Tailwind component library crafted for expressive developer tools—offering keyboard-accessible window frames, tactile buttons, and blueprint layout grids.',
      category: 'Open Source',
      tech: ['React', 'TypeScript', 'Tailwind CSS', 'Vitest', 'Storybook'],
      features: [
        '24+ WAI-ARIA compliant primitives with full keyboard & focus-trap support',
        'Under 7KB gzipped with zero runtime CSS-in-JS overhead',
        'Built-in light/dark token architecture and prefers-reduced-motion guards',
      ],
      caseStudy: {
        challenge:
          'Most component kits look identical out of the box or require heavy runtime styling engines to customize.',
        architecture:
          'Authored composable headless hooks paired with CSS-variable token recipes for instant neo-brutalist theming.',
        outcome:
          'Adopted across 18 community projects with 640+ GitHub stars and 100% unit test coverage on focus management.',
      },
      image: '/src/assets/images/project_gridkit_1796309276666.jpg',
      color: '#E04848',
      liveUrl: 'https://gridkit.tanzos.dev',
      githubUrl: 'https://github.com/tanzeelqaiser/gridkit-ui',
      year: '2024',
    },
  ] as ProjectItem[],

  projectsIntro: {
    left: "Every project here started as an itch I couldn't stop scratching—usually a sluggish workflow, a messy spreadsheet, or a developer tool I wished existed.",
    right:
      'Click any card in the stack below to inspect the architecture, key features, and case study. Everything is built with obsessive attention to speed and tactile craft.',
  },

  githubStats: {
    username: 'tanzeelqaiser',
    repos: 42,
    stars: 890,
    commitsThisYear: 1428,
    // 14 weeks x 7 days contribution intensity (0-4)
    heatmap: [
      [1, 2, 0, 3, 2, 1, 0],
      [2, 3, 4, 2, 3, 1, 1],
      [0, 1, 2, 3, 4, 2, 0],
      [2, 2, 3, 1, 2, 3, 1],
      [1, 4, 3, 4, 2, 0, 1],
      [3, 2, 1, 2, 4, 3, 2],
      [0, 2, 3, 3, 2, 1, 0],
      [2, 4, 4, 2, 3, 2, 1],
      [1, 3, 2, 4, 4, 1, 0],
      [2, 2, 3, 3, 1, 2, 2],
      [3, 4, 2, 3, 4, 2, 1],
      [1, 2, 4, 4, 3, 1, 0],
      [2, 3, 3, 2, 4, 3, 1],
      [3, 4, 3, 4, 4, 2, 2],
    ],
  },

  funFacts: [
    '☕ cups of coffee: way too many',
    '🐛 bugs fixed: 2,400+ (created: classified)',
    '⌨️ favorite shortcut: Ctrl+Shift+P',
    '🎧 current coding fuel: midnight lo-fi & synthwave',
  ],

  playlist: [
    {
      id: 'track-1',
      title: 'Midnight Compile',
      artist: 'TanzOS Tape Deck',
      duration: '2:48',
      // Replace with any royalty-free .mp3 URL; built-in Web Audio lo-fi synth plays automatically as fallback
      url: '',
      bpm: 84,
      rootNote: 220, // A3
    },
    {
      id: 'track-2',
      title: 'Lahore Rain & Keycaps',
      artist: 'Lo-Fi Dev Club',
      duration: '3:12',
      url: '',
      bpm: 78,
      rootNote: 196, // G3
    },
    {
      id: 'track-3',
      title: 'Blueprints at 2 AM',
      artist: 'Analog Circuit',
      duration: '2:56',
      url: '',
      bpm: 92,
      rootNote: 246.94, // B3
    },
    {
      id: 'track-4',
      title: 'Zero Warnings Build',
      artist: 'Coffee Shop 5G',
      duration: '3:04',
      url: '',
      bpm: 88,
      rootNote: 261.63, // C4
    },
    {
      id: 'track-5',
      title: 'Ship It Friday',
      artist: 'Cobalt Synth',
      duration: '2:35',
      url: '',
      bpm: 98,
      rootNote: 293.66, // D4
    },
  ] as TrackItem[],
};
