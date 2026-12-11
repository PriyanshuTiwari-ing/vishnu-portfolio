/**
 * Identity, contact and about content for Vishnu Bhardwaj.
 *
 * Recovered verbatim from the live site (https://vishnu-bhardwaj-lac.vercel.app/)
 * on 2026-12-11, because the original source code is not in this repository.
 * This is the source of truth for personal information: never replace it with
 * content from the design reference.
 */
import avatar from '@/assets/images/avatar.webp'
import portrait from '@/assets/images/portrait.webp'

export const profile = {
  name: 'Vishnu Bhardwaj',
  initials: 'VB',
  role: 'Backend Developer',
  headline:
    'Building production REST APIs, distributed systems and AI-integrated platforms that hold up under real traffic.',
  focus: 'Backend, systems and infrastructure',
  location: 'Rohtak, Haryana',
  availability: 'Available for New Project',
  email: 'vb16vishnu@gmail.com',
  phone: '+91 9204734808',
  phoneHref: 'tel:+919204734808',
  resumeHref: '/vishnu-bhardwaj-resume.pdf',
  portrait: { src: portrait, alt: 'Vishnu Bhardwaj' },
  avatar: { src: avatar, alt: '' },
  socials: {
    github: 'https://github.com/vishnuweb-a',
    linkedin: 'https://www.linkedin.com/in/vishnu-bhardwaj-81006b382',
  },
} as const

export const seo = {
  title: 'Vishnu Bhardwaj - Backend Developer',
  description:
    'Vishnu Bhardwaj - backend developer building production REST APIs, distributed systems and AI-integrated platforms.',
} as const

export const about = {
  lead: 'I work on the parts of a product that have to stay up: the API, the queue, the database and the server it all runs on.',
  paragraphs: [
    'Most of what I build starts as a backend problem - authentication, rate limits, a pipeline that cannot drop work - and the interface follows from it.',
    'The work below is real and shipped or explored end to end, from a courier aggregation backend to a deployment server that provisions its own instances.',
  ],
  stats: [
    { value: 10, label: 'Projects on record' },
    { value: 7, label: 'Roles and engagements' },
    { value: 6, label: 'Areas of work' },
  ],
} as const

export const contact = {
  heading: 'Have a project in mind?',
  body: 'If you need an API that stays up under load, a queue that does not lose work, or an idea carried from a repository to a running server, I would like to hear about it. Tell me what you are building and where it is stuck.',
  cta: 'Contact Me',
  /** Mid-page prompt that sat between Services and Experience. */
  prompt: {
    eyebrow: 'Have something in mind?',
    heading: 'Let’s turn it into something people can actually use.',
    cta: 'Start a project',
  },
  footerNote: "don't be shy.",
  /**
   * Interface labels for the contact dialog's form (added for the redesign;
   * the live site had mailto links only). Sending opens the visitor's mail app
   * addressed to profile.email: nothing is posted to a third-party service.
   */
  form: { name: 'Name', email: 'Email', message: 'Message', submit: 'Send', close: 'Close' },
} as const

/** In-page anchors used by the live site's navigation. Counts are derived from data. */
export const navigation = [
  { id: 'work', label: 'Work' },
  { id: 'service', label: 'Service' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const

export const notFound = {
  heading: 'Page not found',
  body: 'That address does not match anything on this site. It may have been renamed, or the link that brought you here may be out of date.',
  actions: { home: 'Back to home', work: 'View the work' },
} as const

/**
 * Persistent page chrome. Strings are verbatim from the live site ("Skip to
 * content", "Let's Talk", "Download Resume"); the menu labels are accessible
 * names for the compact-menu button.
 */
export const chrome = {
  skipLink: 'Skip to content',
  talk: "Let's Talk",
  resume: 'Download Resume',
  menu: { open: 'Open menu', close: 'Close menu' },
  /** Second nav list (the reference lists its socials there). */
  links: [
    { label: 'GitHub', href: profile.socials.github },
    { label: 'LinkedIn', href: profile.socials.linkedin },
    { label: 'Download Resume', href: profile.resumeHref },
  ],
} as const

/**
 * Hero copy. The reference's marquee sentence is its owner's; ours repeats
 * Vishnu's name and role. The role list holds three real facts in the place
 * of the reference's three role lines.
 */
export const hero = {
  marquee: `${profile.name} — ${profile.role}`,
  intro: profile.headline,
  facts: [profile.role, profile.focus, profile.location],
} as const
