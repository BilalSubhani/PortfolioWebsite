export type ProjectStatus = 'Published on npm' | 'Live';

export interface Project {
  slug: string;
  title: string;
  category: 'Open source' | 'Web';
  summary: string;
  summaryPlain: string;
  status: ProjectStatus;
  stack: string[];
  links: { npm?: string; github?: string; live?: string };
  // A family of packages (shown as a list) and the ones whose npm downloads are counted.
  // For live-tabs only the adapters are counted: each one installs core, so adding core
  // too would count the same install twice.
  packages?: { name: string; npm: string; note: string }[];
  downloadsOf?: string[];
  featured: boolean;
  caseStudy: {
    problem: string;
    approach: string;
    features: string[];
    role: string;
  };
}

export const projects: Project[] = [
  {
    slug: 'live-tabs',
    title: '@live-tabs',
    category: 'Open source',
    summary:
      'Browser-style workspace tabs for React apps: every opened page stays alive in the background, so scroll position, form input and loaded data survive tab switches. One router-agnostic core, with adapters for Next.js, TanStack Router and React Router.',
    summaryPlain:
      'Lets web apps keep several pages open like browser tabs, so nothing you typed or scrolled to is lost when you switch between them. Works with the three most popular ways React apps move between pages.',
    status: 'Published on npm',
    stack: ['React', 'Next.js', 'TanStack Router', 'React Router', 'Zustand'],
    links: { npm: 'https://www.npmjs.com/package/@live-tabs/core' },
    packages: [
      { name: '@live-tabs/core', npm: 'https://www.npmjs.com/package/@live-tabs/core', note: 'router-agnostic store, tab primitives and keep-alive' },
      { name: '@live-tabs/next', npm: 'https://www.npmjs.com/package/@live-tabs/next', note: 'Next.js App Router adapter' },
      { name: '@live-tabs/tanstack-router', npm: 'https://www.npmjs.com/package/@live-tabs/tanstack-router', note: 'TanStack Router adapter' },
      { name: '@live-tabs/react-router', npm: 'https://www.npmjs.com/package/@live-tabs/react-router', note: 'React Router adapter' },
    ],
    downloadsOf: ['@live-tabs/next', '@live-tabs/tanstack-router', '@live-tabs/react-router'],
    featured: true,
    caseStudy: {
      problem:
        'In a React app, leaving a page unmounts it: scroll position, half-filled forms and fetched data are lost. Admin tools and CRMs, where people keep several records open at once, need tabs that keep pages alive, and nothing did that for the Next.js App Router.',
      approach:
        'A router-agnostic core owns the tab strip, groups and keep-alive; thin adapters connect it to each router without taking over navigation, so links, history and deep links keep working. Hidden tabs stay mounted, and idle ones can be released to cap memory.',
      features: [
        'Pages stay alive in the background: scroll, forms, filters and query state survive switching',
        'Tab groups, drag-to-reorder and optional session restore',
        'One core with adapters for Next.js App Router, TanStack Router and React Router',
        'Pause background work per tab, and release idle tabs to cap memory',
      ],
      role: 'Designed and built the library; its keep-alive engine is adapted from tanstack-router-keepalive (MIT). Published on npm.',
    },
  },
  {
    slug: 'verlux',
    title: 'verlux',
    category: 'Open source',
    summary: 'Offline profanity filter for Node.js. Checks 5 languages in one pass, catches disguised words, no dependencies.',
    summaryPlain: 'Filters out swear words in 5 languages, even disguised ones, without needing an internet connection.',
    status: 'Published on npm',
    stack: ['Node.js'],
    links: { npm: 'https://www.npmjs.com/package/verlux' },
    downloadsOf: ['verlux'],
    featured: true,
    caseStudy: {
      problem: 'Filtering profanity usually means calling an external API or shipping heavy dependencies, and simple word lists miss disguised spellings.',
      approach: 'A self-contained Node.js filter that runs fully offline and checks several languages in a single pass.',
      features: ['5 languages checked in one pass', 'Catches disguised words', 'Zero dependencies, works offline'],
      role: 'Designed and built from scratch; published on npm.',
    },
  },
  {
    slug: 'envcanary',
    title: 'envcanary',
    category: 'Open source',
    summary: 'Catches missing or wrong environment settings before deploy, and fails CI when they don’t match.',
    summaryPlain: 'Catches missing or wrong settings before an app goes live, so a broken release is stopped before anyone sees it.',
    status: 'Published on npm',
    stack: ['Node.js', 'CI'],
    links: { npm: 'https://www.npmjs.com/package/envcanary' },
    downloadsOf: ['envcanary'],
    featured: true,
    caseStudy: {
      problem: 'A missing or mistyped environment variable often only shows up after a deploy, when the app is already broken.',
      approach: 'Check environment settings before deploy and make CI fail when they don’t match what the app expects.',
      features: ['Detects missing environment settings', 'Detects wrong values', 'Fails CI on mismatch'],
      role: 'Designed and built from scratch; published on npm.',
    },
  },
  {
    slug: 'currency-icon-map',
    title: 'currency-icon-map',
    category: 'Open source',
    summary: 'Finds the right icon for 184 currencies by code, symbol, country or name, across 4 icon libraries.',
    summaryPlain: 'Finds the right symbol for 184 currencies, whether you search by currency code, symbol, country or name.',
    status: 'Published on npm',
    stack: ['JavaScript', 'Icons'],
    links: { npm: 'https://www.npmjs.com/package/currency-icon-map' },
    downloadsOf: ['currency-icon-map'],
    featured: true,
    caseStudy: {
      problem: 'Matching a currency to the right icon is tedious: libraries name icons differently, and input arrives as a code, a symbol, a country or a name.',
      approach: 'One lookup that resolves any of those inputs to the matching icon in each supported icon library.',
      features: ['184 currencies', 'Look up by code, symbol, country or name', '4 icon libraries supported'],
      role: 'Designed and built from scratch; published on npm.',
    },
  },
  {
    slug: 'portfolio',
    title: 'bilalsubhani.com',
    category: 'Web',
    summary:
      'This site: a statically generated Next.js portfolio with GSAP motion, an interactive skills IDE and a command-line terminal you can actually type into.',
    summaryPlain: 'This website: fast, readable and full of things to play with, including a load-testing lab and a terminal you can type into.',
    status: 'Live',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'GSAP', 'Lenis'],
    links: { github: 'https://github.com/BilalSubhani/PortfolioWebsite', live: 'https://bilalsubhani.com' },
    featured: true,
    caseStudy: {
      problem: 'A resume says what you did. A portfolio should show how you think and build, and still let a recruiter get the picture in 30 seconds.',
      approach:
        'Static generation for speed and SEO, small client-side islands for interaction, and GSAP for all motion, with reduced-motion fallbacks throughout.',
      features: [
        'Interactive terminal with history, autocomplete and offline answers',
        'IDE-style skills explorer with developer and plain-language views',
        'Structured data, sitemap and llms.txt for search and answer engines',
        'Warm dark and light themes with no flash on load',
      ],
      role: 'Designed and built end to end.',
    },
  },
];

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
