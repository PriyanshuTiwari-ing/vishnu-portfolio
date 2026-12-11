/** Experience content recovered verbatim from the live site on 2026-12-11. Newest first. */

export interface Highlight {
  title: string
  detail: string
}

export interface Experience {
  /** Anchor id used by the live site's timeline (#experience-<id>). */
  id: string
  /** Short timeline marker and label, e.g. "LEAD" / "Webytes". */
  marker: string
  markerLabel: string
  category: string
  role: string
  organization?: string
  period?: string
  focus?: string
  description?: string
  highlights?: Highlight[]
  /** Contribution flow shown for the open source entry. */
  flow?: string[]
  stack: string[]
}

export const experienceSection = {
  eyebrow: 'Experience / Leadership / Open Source',
  heading: ['Not just titles.', 'Work I’ve actually done.'],
  intro:
    'Engineering roles, technical leadership, developer communities and open-source work — focused on building, shipping and helping teams execute.',
  status: 'Building now',
  howIWork: {
    label: 'How I work',
    body: 'I’m most useful where engineering, ownership and execution overlap — understanding the problem, building the system and pushing it toward a finished product.',
    flow: ['Lead', 'Build', 'Ship', 'Contribute'],
  },
} as const

export const experience: Experience[] = [
  {
    id: 'development',
    marker: 'NOW',
    markerLabel: 'Development',
    category: 'Product engineering / Software development',
    role: 'Part-time Web Developer',
    period: '2026 — Present',
    focus: 'Frontend and backend workflows',
    description:
      'Building production-ready web features across modern frontend and backend workflows, translating requirements into responsive interfaces and reliable product functionality.',
    highlights: [
      { title: 'Interfaces', detail: 'Responsive implementation' },
      { title: 'Functionality', detail: 'Frontend and backend integration' },
    ],
    stack: ['React', 'TypeScript', 'Supabase', 'APIs'],
  },
  {
    id: 'webytes',
    marker: 'LEAD',
    markerLabel: 'Webytes',
    category: 'Technical leadership / Web',
    role: 'Tech lead',
    organization: 'Webytes',
    period: 'June 2026 - Present',
    focus: 'Frontend engineering · Team coordination · Technical execution',
    description:
      'Leading web-related technical work, helping structure implementation decisions and supporting the team in turning ideas into working interfaces.',
    stack: ['React', 'Frontend', 'UI Engineering', 'Team Leadership'],
  },
  {
    id: 'tech-yantra',
    marker: 'AI',
    markerLabel: 'Tech Yantra',
    category: 'Engineering / AI product',
    role: 'AI engineer',
    organization: 'Tech Yantra',
    period: 'August 2026 - November 2026',
    description:
      'Building AI-automated estate software and PETAI, an AI-driven mobile application. Launching soon.',
    highlights: [
      { title: 'Estate software', detail: 'AI automation' },
      { title: 'PETAI', detail: 'AI-driven mobile application' },
    ],
    stack: [],
  },
  {
    id: 'iit-bombay-ecell',
    marker: 'CAMPUS',
    markerLabel: 'IIT Bombay, E-Cell',
    category: 'Community / Campus',
    role: 'Campus ambassador',
    organization: 'IIT Bombay, E-Cell',
    period: 'May 2026 - August 2026',
    stack: [],
  },
  {
    id: 'zidio',
    marker: 'BUILD',
    markerLabel: 'Zidio',
    category: 'Engineering / Internship',
    role: 'Backend developer, internship',
    organization: 'Zidio',
    period: 'April 2026 - May 2026',
    description:
      'Worked on a distributed video-calling system that scaled to 500 concurrent users, built with Redis, microservices, React, the Gemini API, webhooks and Nginx.',
    highlights: [{ title: 'Distributed video calling', detail: '500 concurrent users' }],
    stack: ['Redis', 'Microservices', 'React', 'Gemini API', 'Webhooks', 'Nginx'],
  },
  {
    id: 'foss-club',
    marker: 'FOSS',
    markerLabel: 'Community',
    category: 'Community / Open source',
    role: 'Organizer',
    organization: 'FOSS Club',
    focus: 'Technical events · Workshops · Community building',
    description:
      'Organizing technical learning initiatives around open source, Git, GitHub and AI — helping students move from learning concepts to actually building projects.',
    highlights: [
      { title: 'Git & GitHub', detail: 'Developer workflows' },
      { title: 'AI workshops', detail: 'Hands-on learning' },
      { title: 'Buildathons', detail: 'Project execution' },
      { title: 'FOSS Club website', detail: 'React 19, TypeScript and Tailwind CSS 4' },
    ],
    stack: ['Git', 'GitHub', 'React', 'TypeScript'],
  },
  {
    id: 'open-source',
    marker: 'OSS',
    markerLabel: 'Web technology',
    category: 'Open source / Web technology',
    role: 'Open Source Contributor',
    focus: 'Web technologies · Community-driven development',
    description:
      'Contributing to open-source web technology projects through code, fixes, improvements and collaborative development practices.',
    flow: ['Issue', 'Branch', 'Code', 'PR', 'Review', 'Merge'],
    stack: ['Git', 'GitHub', 'Web Technologies'],
  },
]
