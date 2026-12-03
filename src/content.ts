// Every word on the page. CONTENT.md is the source of truth.
const GITHUB = 'https://github.com/Airshock72'
// Opens a new LinkedIn message to the developer. Visitors must be signed in to LinkedIn.
const LINKEDIN_MESSAGE = 'https://www.linkedin.com/messaging/compose/?recipient=gela-lomidze-b11b44206'

export const LINKS = {
  top: '#top',
  hireMe: LINKEDIN_MESSAGE,
  repository: GITHUB,
  vertex: 'https://vertex-nine-phi.vercel.app/',
  mojito: 'https://airshock72.github.io/mojito-cocktails/',
  zentrum: 'https://airshock72.github.io/zentrum/',
  xora: 'https://airshock72.github.io/xora/',
  codeRescue: LINKEDIN_MESSAGE,
  startProject: LINKEDIN_MESSAGE,
  shockAuto: 'https://github.com/Airshock72/shockauto',
  about: GITHUB,
  buildYourOwn: LINKEDIN_MESSAGE,
  github: GITHUB,
  linkedin: 'https://www.linkedin.com/in/gela-lomidze-b11b44206/',
  instagram: 'https://www.instagram.com/gela_lomidze__?utm_source=qr&dmpr=cmxuNTNiNjhyYTJm',
  email: 'mailto:gelagela2222@gmail.com',
  phone: 'tel:+995598775776',
  resume: `${import.meta.env.BASE_URL}Gela_Lomidze_Resume.pdf`,
  certificates: 'https://www.linkedin.com/in/gela-lomidze-b11b44206/overlay/Education/708908472/treasury/?profileId=ACoAADR-iT0BW4EhfVejJDB_M96eD5OlwdhYSXU'
}

export const contacts = [
  { name: 'Email', text: 'gelagela2222@gmail.com', link: LINKS.email },
  { name: 'Phone', text: '+995 598 77 57 76', link: LINKS.phone },
  { name: 'LinkedIn', text: 'Message me', link: LINKS.hireMe }
]

export const DISCLAIMER = 'Fan-made GTA VI-style portfolio. Not affiliated with Rockstar Games.'

export const navbar = {
  monogram: 'GTD',
  button: 'Hire Me',
  music: 'Music'
}

export const backToTop = 'Back to top'

export const hero = {
  title: 'Grand Theft Developer',
  tagline: ['Full-stack', 'developer'],
  button: 'Hire Me'
}

export const stack = {
  label: 'Tech stack',
  tags: ['React', 'Typescript', 'MySQL', 'C#', 'Next.js', 'React Native', 'Tailwind', 'AntD', 'MUI', 'ShadCn', 'Bootstrap', 'ASP.NET Core']
}

export const meet = {
  scene: { title: 'Meet the Developer', button: 'Repository' },
  featured: { title: 'Tech Stack' },
  projectButton: 'Go to project',
  projects: [
    { eyebrow: 'Vertex', title: 'Video Learning Platform', link: LINKS.vertex },
    { eyebrow: 'Mojito Cocktails', title: 'Scroll-Animated Landing Page', link: LINKS.mojito },
    { eyebrow: 'Zentrum', title: 'Video Gaming Website', link: LINKS.zentrum },
    { eyebrow: 'Xora', title: 'AI Video Editor Landing Page', link: LINKS.xora }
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
    text: 'Product, API and database, designed and shipped end to end, from the first sketch to production. Delivered very soon.',
    button: 'Start a Project'
  }
}

export const city = {
  title: 'Tbilisi, Georgia.',
  bio: 'I\'m Gela Lomidze, also known as Airshock, a full-stack developer who has spent 6+ years building products for startups, agencies and teams that need to ship fast without breaking things. I work across the whole stack, from the interface people see to the API and database behind it, and I care about code the next developer will thank me for.'
}

export const highlights = {
  work: { eyebrow: 'Status', title: ['Open to Work'], text: 'Available for freelance and contract work from 2026, remote or on site in Tbilisi.', button: 'Hire Me' },
  heist: { eyebrow: 'In Progress', title: ['Next Job:', 'ShockAuto'], text: 'My current project, with its own frontend and backend. I\'m still building it, and the code is open.', button: 'Open the Repository' },
  off: { eyebrow: 'Personal', title: ['Off the Clock'], text: 'Open-source contributor, weekend game jammer and the one who always brings the coffee to the meetup.', button: 'More About Me' }
}

export const missions = {
  heading: 'Missions',
  link: 'Certificates',
  passed: 'Mission passed',
  active: 'In progress',
  list: [
    {
      place: 'Ministry of Labor, Health and Social Defense of Georgia',
      role: 'React / TypeScript Web Developer, Information Technology Agency',
      dates: '03/2025 – Present',
      active: true,
      objectives: [
        'Built a government portal where self-employed foreign nationals apply for the legal right to work in Georgia',
        'Built a verification system for medical studies under the Universal Health Care Program',
        'Built an internal system for managing state utilities, with operator, manager and admin roles'
      ]
    },
    {
      place: 'Blueberry Systems',
      role: 'React / TypeScript Web Developer',
      dates: '02/2025 – 09/2025',
      active: false,
      objectives: [
        'Built a cross-platform AI application with React, TypeScript, Bootstrap and Webpack',
        'Added AI chat, conversation history and search',
        'Added authorization, dark and light themes, and several languages'
      ]
    },
    {
      place: 'Freelance, Tbilisi',
      role: 'React / TypeScript Web Developer',
      dates: '01/2024 – 02/2025',
      active: false,
      objectives: [
        'Built a full-scale distribution application from scratch',
        'Connected products, orders and related data to backend APIs',
        'Set up separate access for users, distributors and admins'
      ]
    },
    {
      place: 'Ilia State University',
      role: 'React / TypeScript Web Developer',
      dates: '10/2021 – 06/2026',
      active: false,
      objectives: [
        'Built and changed React components for the internal app used by HR and procurement',
        'Reviewed code every day with the lead engineer and the team',
        'Took part in pre-project analysis and technical assessments'
      ]
    }
  ]
}

export const wanted = {
  heading: 'Wanted Level',
  groups: [
    { name: 'Languages', skills: ['JavaScript (ES6+)', 'TypeScript', 'C#'] },
    { name: 'Frameworks', skills: ['React', 'Next.js', 'React Native'] },
    { name: 'Interface', skills: ['HTML5', 'CSS3', 'Tailwind CSS', 'Bootstrap', 'Ant Design', 'Material UI', 'shadcn/ui'] },
    { name: 'Backend', skills: ['ASP.NET Core Web API', 'EF Core', 'REST APIs', 'SQL'] },
    { name: 'Tools', skills: ['Git', 'GitHub', 'GitLab', 'Vite', 'Webpack'] }
  ]
}

export const countdown = {
  title: 'drops in',
  units: ['days', 'hours', 'minutes', 'seconds']
}

export const footer = {
  pill: 'Build Your Own',
  pillText: 'Want a portfolio like this? Message me and I\'ll build yours.',
  socials: [
    { name: 'GitHub', link: LINKS.github },
    { name: 'LinkedIn', link: LINKS.linkedin },
    { name: 'Instagram', link: LINKS.instagram }
  ],
  links: [
    { name: 'Email', link: LINKS.email },
    { name: 'Résumé', link: LINKS.resume }
  ],
  badge: 'D',
  badgeTitle: 'Rated D for Developer',
  badgeText: 'Clean Code, Mild Refactoring, Frequent Coffee.',
  copyright: '© 2026 Grand Theft Developer.'
}
