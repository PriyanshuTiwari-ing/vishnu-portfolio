/** Services content recovered verbatim from the live site on 2026-12-11. */

export interface Service {
  id: string
  label: string
  /** Heading as shown, with the published line break. */
  title: string[]
  description: string
  stack: string[]
}

export const servicesSection = {
  eyebrow: 'Services / What I Build',
  heading: ['From idea to', 'working product.'],
  intro:
    'I build production-focused digital products across web, mobile, backend systems and AI — designed to solve a real problem, not just look impressive.',
  badge: 'Build',
} as const

export const services: Service[] = [
  {
    id: 'product-engineering',
    label: 'Product Engineering',
    title: ['Full-stack web', 'development.'],
    description:
      'Fast, responsive and scalable web products — from landing experiences to dashboards, portals and complete SaaS platforms.',
    stack: ['React', 'Next.js', 'TypeScript', 'Tailwind', 'Node.js', 'API'],
  },
  {
    id: 'backend',
    label: 'Backend',
    title: ['Backend systems', '& APIs.'],
    description:
      'Secure APIs, authentication, databases, RBAC, integrations and backend workflows built for real application use.',
    stack: ['Node.js', 'FastAPI', 'Supabase', 'PostgreSQL'],
  },
  {
    id: 'intelligence',
    label: 'Intelligence',
    title: ['AI apps', '& agents.'],
    description:
      'AI-powered products using LLMs, RAG, intelligent workflows, agents, analysis pipelines and automation.',
    stack: ['LLMs', 'Gemini', 'RAG', 'Agents'],
  },
  {
    id: 'mobile',
    label: 'Mobile',
    title: ['Mobile apps', 'that feel native.'],
    description:
      'Cross-platform mobile experiences with authentication, realtime data and backend integration.',
    stack: ['React Native', 'Expo', 'Clerk', 'Supabase'],
  },
  {
    id: 'interface',
    label: 'Interface',
    title: ['Frontend & UI implementation'],
    description: 'Turning designs into responsive, polished, production-ready interfaces.',
    stack: [],
  },
  {
    id: 'automation',
    label: 'Automation',
    title: ['Integrations & workflows'],
    description: 'Connecting APIs, services and automation into reliable product workflows.',
    stack: [],
  },
]

/** Words in the looping marquee under the services grid. */
export const serviceMarquee = [
  'Web Development',
  'AI Products',
  'Mobile Apps',
  'Backend Systems',
  'Supabase',
  'API Integrations',
  'React',
  'TypeScript',
] as const
