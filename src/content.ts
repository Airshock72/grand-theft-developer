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
  startProject: '#'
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
