export type Pose = "idle" | "wave" | "point" | "think" | "cheer";

// ✏️ Edit everything in this file to make the portfolio yours.
export const profile = {
  name: "Moses Adera",
  role: "Aspiring DevOps Engineer & Web Developer",
  tagline:
    "I build fast, useful web apps and I am learning to ship and run them reliably in the cloud.",
  about: [
    "I am a student at RUDN University, originally from Nairobi, Kenya, working towards a career as a DevOps engineer.",
    "I like building things end to end: the code, the hosting, the domain, the search visibility. My live projects run on Cloudflare, and I work comfortably on the Linux command line.",
    "Outside of code I play basketball and learn languages. I speak Swahili and English, and I am learning Russian and German.",
  ],
  github: "https://github.com/mosesadera777-dev",
  email: "mosesadera777@gmail.com",
};

export const nav = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export const projects = [
  {
    title: "Atlas Radio",
    status: "Live",
    url: "https://atlas-radio.com",
    repo: "https://github.com/mosesadera777-dev/atlas-radio",
    description:
      "A free global radio directory: stream live stations from over 200 countries, filter by country, genre and language, jump to a random station with Teleport, set a sleep timer, and embed any station on your own site.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS", "Radio Browser API", "Cloudflare"],
  },
  {
    title: "StudyBridge",
    status: "Live · Telegram bot in progress",
    url: "https://studybridge-6bd.pages.dev/",
    repo: "",
    description:
      "A study helper for students with lecture translation and writing tools across seven languages. A Telegram bot and Mini App are being built on a Cloudflare Worker.",
    tags: ["Cloudflare", "Telegram Mini App", "Multilingual"],
  },
];

export const skillGroups = [
  {
    title: "Web development",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Three.js / React Three Fiber"],
  },
  {
    title: "Cloud & tooling",
    items: ["Cloudflare (Workers, DNS, Email Routing)", "Git & GitHub", "Auto-deploy from GitHub", "Linux (Fedora)", "Shell"],
  },
  {
    title: "Also",
    items: ["SEO & Search Console", "Assembly (NASM) coursework", "LaTeX"],
  },
  {
    title: "Learning next",
    items: ["CI/CD pipelines", "Containers", "Infrastructure as code"],
  },
];

export const bubbles: Record<Pose, string> = {
  idle: "Move your mouse, I am watching 👀",
  wave: "Hi, I am Moses! 👋 Welcome to my portfolio.",
  point: "Have a look at what I have built 👈",
  think: "Here is the tech I work with 🛠️",
  cheer: "Let us build something great! 🎉",
};
