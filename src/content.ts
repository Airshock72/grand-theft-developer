// Every word on the page. CONTENT.md is the source of truth.
export const LINKS = {
  top: '#top',
  hireMe: '#',
  watchScene: '#',
  watchFeatured: '#',
  vertex: 'https://github.com/Airshock72/vertex',
  mojito: 'https://github.com/Airshock72/mojito-cocktails',
  zentrum: 'https://github.com/Airshock72/zentrum',
  xora: 'https://github.com/Airshock72/xora',
  modernLuxe: 'https://github.com/Airshock72/modern-luxe',
  codeRescue: '#',
  startProject: '#',
  caseStudy: 'https://github.com/Airshock72/vertex',
  about: '#',
  clients: '#',
  review: '#',
  blog: '#',
  posts: ['#', '#', '#'],
  buildYourOwn: '#',
  github: '#',
  linkedin: '#',
  x: '#',
  youtube: '#',
  email: '#',
  resume: '#',
  privacy: '#'
}

export const DISCLAIMER = 'Fan-made GTA VI-style portfolio. Not affiliated with Rockstar Games.'

export const navbar = {
  monogram: 'GTD',
  menu: 'Menu',
  button: 'Hire Me'
}

export const hero = {
  title: 'Grand Theft Developer',
  tagline: ['Full-stack', 'developer'],
  button: 'Hire Me',
  tags: ['React', 'Typescript', 'MySQL', 'C#', 'Next.js', 'React Native', 'Tailwind', 'AntD', 'MUI', 'ShadCn', 'Bootstrap', 'ASP.NET Core']
}

export const meet = {
  scene: { eyebrow: 'Watch', title: 'Meet the Developer' },
  featured: { eyebrow: 'Watch', title: 'Ride Along', button: 'Play' },
  projects: [
    { eyebrow: 'Vertex', title: 'Video Learning Platform', link: LINKS.vertex },
    { eyebrow: 'Mojito Cocktails', title: 'Scroll-Animated Landing Page', link: LINKS.mojito },
    { eyebrow: 'Zentrum', title: 'Video Gaming Website', link: LINKS.zentrum },
    { eyebrow: 'Xora', title: 'AI Video Editor Landing Page', link: LINKS.xora },
    { eyebrow: 'Modern Luxe', title: 'Furniture Store Website', link: LINKS.modernLuxe }
  ]
}

export const services = {
  heading: 'Services',
  rescue: {
    title: 'Code Rescue',
    text: 'For existing teams: slow pages, flaky deploys or a codebase nobody wants to touch. I find the problems, fix them and leave it documented.',
    button: 'See What\'s Included'
  },
  builds: {
    eyebrow: 'For new products',
    title: ['Full-Stack', 'Builds'],
    text: 'Product, API and database, designed and shipped end to end, from the first sketch to production. Typically six to ten weeks.',
    button: 'Start a Project'
  }
}

export const city = {
  title: 'Tbilisi, Georgia.',
  bio: 'I\'m Airshock, a full-stack developer who has spent 6+ years building products for startups, agencies and teams that need to ship fast without breaking things. I work across the whole stack, from the interface people see to the API and database behind it, and I care about code the next developer will thank me for.'
}

export const highlights = {
  work: { eyebrow: 'Status', title: ['Open to Work'], text: 'Available for freelance and contract work from 2027, remote or on site in Tbilisi.', button: 'Hire Me' },
  heist: { eyebrow: 'Case Study', title: ['The Heist:', 'Building Vertex'], text: 'How I built a learning platform with video courses, lesson search and user accounts.', button: 'Read the Case Study' },
  off: { eyebrow: 'Personal', title: ['Off the Clock'], text: 'Open-source contributor, weekend game jammer and the one who always brings the coffee to the meetup.', button: 'More About Me' }
}

export const clients = {
  heading: 'Clients',
  link: 'View All',
  list: { eyebrow: 'Sample Clients', title: ['Startups, Agencies and Product Teams'], button: 'See All Clients' },
  review: { eyebrow: 'Sample Review', title: ['“Incredibly fast, detail-oriented, and easy to work with.”'], button: 'Read the Review' }
}

export const blog = {
  heading: 'Blog',
  link: 'View all',
  posts: [
    { title: '700 AI Agents Escaped and Became Hackers', date: 'November 3, 2026' },
    { title: 'Agentic Engineering in 2026', date: 'October 21, 2026' },
    { title: 'Think System Design & Architecture', date: 'October 8, 2026' }
  ]
}

export const footer = {
  pill: 'Build Your Own',
  pillText: 'Want a portfolio like this? Here\'s how it was built, step by step.',
  socials: [
    { name: 'GitHub', link: LINKS.github },
    { name: 'LinkedIn', link: LINKS.linkedin },
    { name: 'X', link: LINKS.x },
    { name: 'YouTube', link: LINKS.youtube }
  ],
  links: [
    { name: 'Email', link: LINKS.email },
    { name: 'Résumé', link: LINKS.resume },
    { name: 'Privacy', link: LINKS.privacy }
  ],
  badge: 'D',
  badgeTitle: 'Rated D for Developer',
  badgeText: 'Clean Code, Mild Refactoring, Frequent Coffee.',
  copyright: '© 2026 Grand Theft Developer.'
}
