# Grand Theft Developer

The portfolio of **Gela Lomidze** (Airshock), a frontend-focused full-stack developer in Tbilisi, Georgia. Its look and scrolling are inspired by the GTA VI website.

> Fan-made GTA VI-style portfolio. Not affiliated with Rockstar Games.

## What's on the page

- **Hero:** picture pieces fly in and form a collage, then the logo appears
- **Meet the Developer:** my tech stack and four projects with live demos
- **Services:** a video that moves as you scroll, and what I can do for you
- **Tbilisi, Georgia:** my bio over a city video, and what I'm working on now
- **Missions:** my work history
- **Wanted Level:** my skills, shown as five stars
- **Countdown:** time left until New Year in Tbilisi
- **Extras:** a glow that follows the mouse, a music button, and a back-to-top button

The site works on phones and computers. It also has a calmer version for people who turn on reduced motion.

## Tech stack

| Tool | Used for |
|---|---|
| React 19 | Building the page |
| TypeScript 6 | All the code |
| Vite 8 | Running and building the site |
| Tailwind CSS 4 and custom CSS | Styling |
| GSAP and ScrollTrigger | Animations |
| Lenis | Smooth scrolling |
| Web Audio API | Music made in the browser |
| Cloudinary | Hosting the videos |
| ESLint | Checking the code |
| sharp and Playwright | Scripts that prepare images and measure pages |

## Run it on your computer

You need [Node.js](https://nodejs.org/) 24 or newer and [Git](https://git-scm.com/).

1. Download the project:

   ```bash
   git clone https://github.com/Airshock72/grand-theft-developer.git
   cd grand-theft-developer
   ```

2. Install the packages:

   ```bash
   npm install
   ```

3. Start the site:

   ```bash
   npm run dev
   ```

4. Open the address shown in the terminal, usually http://localhost:5173.

You need an internet connection to see the videos.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site and updates it as you edit |
| `npm run build` | Checks the types and builds the site into `dist/`, ready for search engines |
| `npm run preview` | Opens the built site; run `npm run build` first |
| `npm run lint` | Checks the code for problems |

## Where things are

```
public/            site icons and the sharing picture
src/
  components/      the parts of the page
  content.ts       the text and links
  index.css        the styles
  intro.ts         the opening animation
  scroll.ts        the scroll animations
  assets/          images, fonts and video links
tools/             image and measuring scripts
```

To change the text or links, edit `src/content.ts`. The page title, description and search tags are in `index.html`. If the site's address changes, update it there and in `tools/prerender.ts`.

## Contact

- [GitHub](https://github.com/Airshock72)
- [LinkedIn](https://www.linkedin.com/in/gela-lomidze-b11b44206/)
