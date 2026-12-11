/**
 * Project content recovered verbatim from the live site (home page cards and the
 * /project/:slug detail pages) on 2026-12-11. Order matches the live site.
 *
 * Known issues carried over from the live site, kept as data so they can be fixed
 * deliberately rather than silently:
 * - Several "Live Preview" buttons point at GitHub repositories, not live sites
 *   (recorded here as `previewHref`).
 * - PETZO and HACKPRIX have no detail page (`detail` is undefined), and the live
 *   site showed no image for them. Their `card` and `mobile` images are
 *   screenshots of their own live websites, taken on 2026-12-11 at 1280x720 and
 *   390x844 (@2x) at the user's request.
 *
 * The redesign shows only the projects in `featuredSlugs` (chosen by the user
 * on 2026-12-11); `allProjects` keeps the full recovered record.
 * - Detail pages without their own gallery image fell back to the ShipBihar and
 *   Yarnvia card images.
 */
import expenseTracker from '@/assets/images/expense-tracker.webp'
import expenseTrackerCard from '@/assets/images/expense-tracker-card.webp'
import fossClub from '@/assets/images/foss-club.webp'
import fossClubCard from '@/assets/images/foss-club-card.webp'
import furniture from '@/assets/images/furniture.webp'
import furnitureCard from '@/assets/images/furniture-card.webp'
import hackprix from '@/assets/images/hackprix.webp'
import hackprixCard from '@/assets/images/hackprix-card.webp'
import petzo from '@/assets/images/petzo.webp'
import petzoCard from '@/assets/images/petzo-card.webp'
import shipBihar from '@/assets/images/ship-bihar.webp'
import shipBiharCard from '@/assets/images/ship-bihar-card.webp'
import yarnvia from '@/assets/images/yarnvia.webp'
import yarnviaCard from '@/assets/images/yarnvia-card.webp'

export type ProjectKind = 'Real project' | 'Exploration' | 'AI pet care / Mobile application' | 'Hackathon portal'

export interface ProjectImage {
  src: string
  alt: string
}

export interface ProjectDetail {
  tags: string[]
  summary: string
  service: string
  role: string
  reflection: string
  /** Mobile screenshot shown on the detail page. */
  screen?: ProjectImage
}

export interface Project {
  slug: string
  title: string
  /** Long title used in "More work" cards on detail pages. */
  fullTitle?: string
  kind: ProjectKind
  /** Small line above the title on the home card (PETZO only). */
  kicker?: string
  description: string
  stack: string[]
  githubHref?: string
  liveHref?: string
  /** "Live Preview" target on the detail page, as published. */
  previewHref?: string
  card?: ProjectImage
  /** Phone-size screenshot, for projects without a detail page. */
  mobile?: ProjectImage
  detail?: ProjectDetail
}

export const allProjects: Project[] = [
  {
    slug: 'petzo',
    title: 'PETZO',
    kind: 'AI pet care / Mobile application',
    kicker: 'Scan → Analyze → Care',
    description:
      'AI-powered pet care application built around intelligent visual analysis and a mobile-first experience.',
    stack: ['React Native', 'Expo', 'Clerk', 'Supabase'],
    githubHref: 'https://github.com/vishnuweb-a/petai',
    liveHref: 'https://petai-web-lovat.vercel.app/',
    card: { src: petzoCard, alt: 'PETZO website home page on desktop' },
    mobile: { src: petzo, alt: 'PETZO website home page on mobile' },
  },
  {
    slug: 'hackprix',
    title: 'HACKPRIX',
    kind: 'Hackathon portal',
    description:
      'Hackathon portal for event information, schedules, registrations, teams and supporting event workflows.',
    stack: [],
    githubHref: 'https://github.com/vishnuweb-a/hackprix',
    liveHref: 'https://hackprixfossclub.vercel.app/',
    card: { src: hackprixCard, alt: 'HACKPRIX website home page on desktop' },
    mobile: { src: hackprix, alt: 'HACKPRIX website home page on mobile' },
  },
  {
    slug: 'shipbihar',
    title: 'ShipBihar',
    fullTitle: 'ShipBihar - Logistics and Courier Aggregation Backend',
    kind: 'Real project',
    description:
      'A courier aggregation backend that prices, books and tracks shipments across multiple providers.',
    stack: ['Node.js', 'Express', 'MongoDB', 'Redis', 'RabbitMQ', 'Razorpay'],
    githubHref: 'https://github.com/vishnuweb-a/aggregator-software',
    previewHref: 'https://github.com/vishnuweb-a/aggregator-software',
    card: { src: shipBiharCard, alt: 'ShipBihar shipment booking interface' },
    detail: {
      tags: ['Backend', 'Distributed Systems'],
      summary:
        'ShipBihar aggregates several courier providers behind one API. It authenticates users with rotating JWT refresh tokens, prices shipments from a Redis-cached rate table, settles payments through a wallet, and pushes every booking onto a RabbitMQ pipeline so a slow provider never blocks a request.',
      service: 'Backend architecture, payments, async pipeline',
      role: 'Sole backend engineer',
      reflection:
        'The interesting problem was reconciliation: payments, provider responses and shipment status all arrive at different times, so the wallet and the queue had to agree on a single source of truth.',
      screen: {
        src: shipBihar,
        alt: 'ShipBihar home screen on mobile, showing the courier booking entry point',
      },
    },
  },
  {
    slug: 'scalable-ecommerce-platform',
    title: 'Yarnvia',
    fullTitle: 'Yarnvia - Scalable E-commerce Platform',
    kind: 'Real project',
    description:
      'A production apparel storefront handling roughly a thousand requests an hour, deployed and maintained end to end.',
    stack: ['Node.js', 'MongoDB', 'Nginx', 'Linux', 'DNS'],
    card: {
      src: yarnviaCard,
      alt: 'Yarnvia storefront on mobile, showing search, category navigation and a featured collection',
    },
    detail: {
      tags: ['Production', 'Infrastructure'],
      summary:
        'A commerce application taken from local development to a live host: application code, hosting, domain and DNS configuration, and the production environment around it. It sustained approximately 1,000 requests per hour and the work contributed to a reported 20 percent growth improvement.',
      service: 'Application work, deployment, production infrastructure',
      role: 'Developer and operator',
      reflection:
        'Most of the value here was operational rather than architectural - knowing what breaks after deployment is a different skill from getting it working locally.',
      screen: {
        src: yarnvia,
        alt: 'Yarnvia home screen with search, category navigation, a featured collection and the cart',
      },
    },
  },
  {
    slug: 'sentinelmind',
    title: 'SentinelMind',
    fullTitle: 'SentinelMind - AI Decision Review Platform',
    kind: 'Real project',
    description:
      'A decision-review tool that stores past calls and uses a language model to surface what changed.',
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Postgres', 'Recharts', 'Gemini'],
    githubHref: 'https://github.com/vishnuweb-a/hindsight-mvp',
    previewHref: 'https://github.com/vishnuweb-a/hindsight-mvp',
    detail: {
      tags: ['Full Stack', 'AI'],
      summary:
        'SentinelMind records decisions and their reasoning, then reads them back with context. It is a Next.js application over Supabase and Postgres, with Google Gemini handling the analysis pass and Recharts rendering the trends.',
      service: 'Product engineering, data model, model integration',
      role: 'Sole developer',
      reflection:
        'The hard part was not the model call - it was designing a schema that keeps a decision, its context and its outcome linked well enough to be worth reviewing later.',
    },
  },
  {
    slug: 'nycom',
    title: 'Nycom',
    kind: 'Real project',
    description:
      'A media studio site with a validated content pipeline and asset delivery through Cloudinary.',
    stack: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Zod', 'Supabase', 'Cloudinary'],
    githubHref: 'https://github.com/vishnuweb-a/nycom',
    previewHref: 'https://github.com/vishnuweb-a/nycom',
    detail: {
      tags: ['Full Stack', 'Deployment'],
      summary:
        'Nycom is a React and Vite application backed by Supabase, with Zod validating every form boundary and Cloudinary handling media transforms and delivery. It runs across Vercel and Hostinger with its own domain configuration.',
      service: 'Frontend architecture, content pipeline, deployment',
      role: 'Sole developer',
      reflection:
        'Validating at the edges with Zod meant the Supabase layer could stay thin, and the media pipeline never had to guess what it was being handed.',
    },
  },
  {
    slug: 'foss-club-website',
    title: 'FOSS Club',
    kind: 'Real project',
    description:
      'A site for an open source club, built around a four-step path from first contribution onwards.',
    stack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS 4'],
    card: { src: fossClubCard, alt: '' }, // alt text not published on the live site
    detail: {
      tags: ['Frontend', 'Community'],
      summary:
        'A community site for a free and open source software club. The landing view is set in a terminal idiom - monospaced, bracketed, over a dark field - and lays the club out in four numbered steps: learn the foundations, build something real, contribute in public, grow together. It is a React 19 application on Vite, typed throughout, with Tailwind CSS 4 for the interface.',
      service: 'Frontend architecture and interface build',
      role: 'Sole developer',
      reflection:
        'The terminal framing does real work here: a club that asks people to contribute in public reads better in the idiom its members already write in.',
      screen: {
        src: fossClub,
        alt: 'FOSS Club landing view on mobile, showing the four-step introduction',
      },
    },
  },
  {
    slug: 'furniture-display',
    title: 'Furniture Display',
    kind: 'Real project',
    description:
      'A single-page storefront for a furniture maker, routed to WhatsApp and a phone call rather than a checkout.',
    stack: ['Python', 'JavaScript', 'CSS'],
    card: { src: furnitureCard, alt: '' }, // alt text not published on the live site
    detail: {
      tags: ['Frontend', 'Landing Page'],
      summary:
        'A landing page for a furniture business selling bunk beds, single beds, study tables, desk benches and writing chairs into homes, hostels and classrooms. There is no cart: the page carries a persistent contact bar so an enquiry goes straight to WhatsApp or a phone call, which is how the business actually takes orders.',
      service: 'Landing page build and enquiry flow',
      role: 'Sole developer',
      reflection:
        'Skipping the checkout was the right call. The shortest path to a sale here is a message, so the whole page is arranged to produce one.',
      screen: {
        src: furniture,
        alt: 'Furniture landing page on mobile, showing the headline and the persistent enquiry bar',
      },
    },
  },
  {
    slug: 'github-code-rag',
    title: 'Code RAG',
    kind: 'Exploration',
    description:
      'Semantic search over a repository, indexing seventeen thousand code chunks with local inference only.',
    stack: ['FastAPI', 'ChromaDB', 'Ollama', 'Qwen2.5-Coder'],
    detail: {
      tags: ['AI', 'Retrieval'],
      summary:
        'A retrieval system that chunks a repository, embeds it into ChromaDB, and answers questions about it through Qwen2.5-Coder running under Ollama. Indexing, semantic search and context-aware retrieval are exposed as FastAPI endpoints, and nothing leaves the machine.',
      service: 'Retrieval architecture, embedding pipeline, API design',
      role: 'Sole developer',
      reflection:
        'Chunk boundaries decided the quality of every answer. Splitting on syntax rather than line count was the change that made retrieval usable.',
    },
  },
  {
    slug: 'deployment-platform',
    title: 'Deploy Platform',
    kind: 'Exploration',
    description:
      'A deployment server that clones a repository, installs it and provisions a running instance.',
    stack: ['Node.js', 'Ubuntu', 'Docker', 'AWS EC2', 'SSH'],
    detail: {
      tags: ['Infrastructure', 'Linux'],
      summary:
        'A Node service that takes a repository URL, clones it, installs dependencies, assigns a port and brings the application up under Linux process management. It runs on an AWS EC2 instance configured from scratch: SSH key authentication, networking, reverse proxy, DNS.',
      service: 'Server provisioning, process management, networking',
      role: 'Sole developer',
      reflection:
        'Building this was the fastest way to understand what a platform-as-a-service is actually doing between a git push and a live URL.',
    },
  },
  {
    slug: 'expense-tracker',
    title: 'Expense Tracker',
    kind: 'Exploration',
    description: 'A React Native expense tracker built with Expo Router and typed end to end.',
    stack: ['React Native', 'Expo', 'TypeScript', 'Expo Router'],
    githubHref: 'https://github.com/vishnuweb-a/expense-tracker-mobile-application',
    previewHref: 'https://github.com/vishnuweb-a/expense-tracker-mobile-application',
    card: { src: expenseTrackerCard, alt: '' }, // alt text not published on the live site
    detail: {
      tags: ['Mobile', 'React Native'],
      summary:
        'A mobile expense tracker built on React Native and Expo, with Expo Router handling navigation and TypeScript covering the data model. The home view carries the month balance, income and expense totals, a spend breakdown by category and a recent transaction list.',
      service: 'Mobile application, navigation, local persistence',
      role: 'Sole developer',
      reflection:
        'Expo Router made the navigation tree readable, which mattered more than expected once the app had more than four screens.',
      screen: {
        src: expenseTracker,
        alt: 'Expense tracker home screen showing balance, category breakdown and recent transactions',
      },
    },
  },
]

/** The projects shown in the redesign, in this order (user's choice, 2026-12-11). */
export const featuredSlugs = ['petzo', 'hackprix', 'foss-club-website'] as const

export const projects: Project[] = featuredSlugs.map((slug) => {
  const project = allProjects.find((p) => p.slug === slug)
  if (!project) throw new Error(`Unknown featured project: ${slug}`)
  return project
})

export const workSection = {
  eyebrow: 'Selected work / 2026',
  heading: 'Projects that move with you.',
} as const

/** Labels on the live site's project pages, verbatim ("View" is the card cursor label). */
export const projectLabels = {
  back: 'Back',
  live: 'Live Preview',
  github: 'GitHub',
  service: 'Service',
  role: 'Role',
  tools: 'Tools',
  view: 'View',
} as const
