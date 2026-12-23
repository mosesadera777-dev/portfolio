export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  slug: "pitchedge-ai" | "studybridge" | "atlas-radio" | "nebula-vpn" | "office-installer";
  name: string;
  /** The project’s colour on dark, and as a ground for ink-coloured text. */
  signal: string;
  line: string;
  summary: string;
  /** What the point field is showing while this project is tuned in. */
  reading: string;
  facts: { label: string; value: string }[];
  /** The route one request takes, in order. */
  path: { name: string; does: string }[];
  highlights: { title: string; body: string }[];
  stack: string[];
  /** The live site comes first. A project without one starts with its source. */
  links: ProjectLink[];
  note?: string;
}

/**
 * The only projects on the site. Every statement here was checked against the project’s own
 * repository; when a project changes, change it here too.
 */
export const PROJECTS: readonly Project[] = [
  {
    slug: "pitchedge-ai",
    name: "PitchEdge AI",
    signal: "#7cc9a2",
    line: "Football forecasts you can check afterwards.",
    summary:
      "A football probability engine. It fits a Dixon-Coles model to league results, tests whether Elo, rest days and expected goals improve it, and records each forecast before kickoff so it can be graded against the final score.",
    reading: "Every score from 0–0 to 6–6, as tall as it is likely",
    facts: [
      { label: "Model", value: "Dixon-Coles, Elo, expected goals" },
      { label: "Output", value: "Daily and weekly betslips, Jackpot Analyzer" },
      { label: "Delivery", value: "Web, and automated picks on Telegram" },
    ],
    path: [
      { name: "Football data", does: "Football-Data.org, API-Football and The Odds API supply fixtures, results, team news and prices." },
      { name: "Cache", does: "Memory, then Cloudflare’s Cache API, then optional KV. Serves the last good answer if a source is down." },
      { name: "Model", does: "Fits team strengths, builds a grid of scorelines, then calibrates if that helps." },
      { name: "Neon PostgreSQL", does: "Stores the forecast before kickoff and the grade after full time." },
      { name: "Web and Telegram", does: "Slips go to the site and to @pitchedgeai, followed by their results." },
    ],
    highlights: [
      {
        title: "New signals have to earn their place",
        body: "Each addition is tested on a walk-forward backtest that only sees earlier results. Elo, rest days and expected goals are used only when they lower the error on matches held back from the choice.",
      },
      {
        title: "Forecasts lock at kickoff",
        body: "A forecast stops changing when the match starts, then gets graded from the official 90-minute score. Cancelled and postponed matches are left out.",
      },
      {
        title: "It shows where it loses",
        body: "The analytics page sets the model beside bookmakers’ closing odds, which are still sharper. That gap is the measure for every improvement.",
      },
      {
        title: "Built for tight API quotas",
        body: "The free data plans allow ten requests a minute on one source and a hundred a day on another. Caching and request budgets keep the site inside both.",
      },
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "Cloudflare Workers", "Neon PostgreSQL", "Football-Data.org", "API-Football", "The Odds API", "Telegram Bot API", "Vitest"],
    links: [
      { label: "Open PitchEdge AI", href: "https://pitchedge-ai.mosesadera777.workers.dev" },
      { label: "@pitchedgeai on Telegram", href: "https://t.me/pitchedgeai" },
      { label: "Source code", href: "https://github.com/mosesadera777-dev/pitchedge-ai" },
    ],
    note: "PitchEdge publishes statistical estimates, not betting advice.",
  },
  {
    slug: "studybridge",
    name: "StudyBridge",
    signal: "#efbd66",
    line: "Lectures in seven languages, formulas untouched.",
    summary:
      "A free study platform for students taught in a language that isn’t their own. It translates whole lectures, works through maths step by step and prepares oral exams, on the web or inside Telegram.",
    reading: "A bridge from the lecturer’s language to yours",
    facts: [
      { label: "Languages", value: "English, Russian, Chinese, French, Spanish, Arabic, Portuguese" },
      { label: "Where", value: "Web, Telegram bot and Mini App" },
      { label: "Price", value: "Free" },
    ],
    path: [
      { name: "Web or Telegram", does: "A student sends text, a photo, a PDF or a Word file." },
      { name: "Webhook Worker", does: "Checks the secret in constant time, limits the rate and answers Telegram straight away." },
      { name: "Cloudflare Queue", does: "Holds the slow jobs: translations, quizzes, oral practice." },
      { name: "Workers AI", does: "Translates and explains. Groq or Gemini can take over when their keys are set." },
      { name: "Supabase", does: "Keeps accounts, notes and the timetable, with row-level security on every table." },
    ],
    highlights: [
      {
        title: "The formula is never translated",
        body: "Lectures are translated paragraph by paragraph with strict instructions to leave LaTeX, symbols, units and code exactly as written. Arabic is set right to left.",
      },
      {
        title: "Slow work goes to a queue",
        body: "The bot replies at once and hands long jobs to Cloudflare Queues, so a long lecture can’t hold up the chat.",
      },
      {
        title: "Telegram sign-in is verified",
        body: "The Mini App checks Telegram’s signed launch data with HMAC-SHA256 and refuses proofs that have expired or carry a future date.",
      },
      {
        title: "One account in both places",
        body: "Answers saved in the chat arrive in Notes on the website. The bot reads the same timetable and sends reminders before each exam.",
      },
    ],
    stack: ["Cloudflare Workers AI", "Cloudflare Workers", "Queues", "Cron Triggers", "Cloudflare Pages", "Supabase", "Telegram Bot API", "JavaScript", "GSAP", "Three.js"],
    links: [
      { label: "Open StudyBridge", href: "https://studybridge-6bd.pages.dev" },
      { label: "@StudyBridge7_bot on Telegram", href: "https://t.me/StudyBridge7_bot" },
      { label: "Source code", href: "https://github.com/mosesadera777-dev/studybridge" },
    ],
  },
  {
    slug: "atlas-radio",
    name: "Atlas Radio",
    signal: "#ff937a",
    line: "The world’s radio, one click away.",
    summary:
      "Live FM, AM and internet radio from more than 200 countries, playing in the browser. There is no account to make: favourites, history and theme stay on the listener’s device.",
    reading: "Land only, because that’s where the stations are",
    facts: [
      { label: "Browse", value: "By country, genre and language" },
      { label: "Listen", value: "Now Playing titles, sleep timer, lock-screen controls" },
      { label: "Install", value: "Mobile app from the browser, in light or dark" },
    ],
    path: [
      { name: "Radio Browser", does: "An open station directory. The app moves to another mirror if one stops answering." },
      { name: "Static app", does: "Country and genre pages are built ahead of time and served by Cloudflare." },
      { name: "Audio engine", does: "Plays the stream, loads HLS support only when needed and reconnects after a drop." },
      { name: "Now Playing Worker", does: "Reads the track title from the station’s stream and hands it to the player." },
      { name: "Phone or desktop", does: "Installs like an app and shows controls on the lock screen." },
    ],
    highlights: [
      {
        title: "Streams that recover",
        body: "Radio streams drop often. If one goes quiet for fifteen seconds the engine looks for a fresh address and reconnects, up to five times, before it tells the listener.",
      },
      {
        title: "Track titles from a separate Worker",
        body: "A web page can’t easily read the song title carried in a radio stream. A small Cloudflare Worker reads it instead, and the player asks for an update every twenty seconds.",
      },
      {
        title: "Offline, without touching the audio",
        body: "The service worker keeps the app and the last station lists available offline. Live streams always bypass it.",
      },
      {
        title: "A real page for every country",
        body: "Country and genre pages are plain HTML made at build time, so each one loads fast and can be found in search.",
      },
    ],
    stack: ["Next.js 16", "TypeScript", "Tailwind CSS", "hls.js", "Zustand", "Media Session API", "Service Worker", "Radio Browser API", "Cloudflare Workers"],
    links: [
      { label: "Open Atlas Radio", href: "https://atlas-radio.com" },
      { label: "Source code", href: "https://github.com/mosesadera777-dev/atlas-radio" },
    ],
  },
  {
    slug: "nebula-vpn",
    name: "NebulaVPN",
    signal: "#9ad3ec",
    line: "A private VPN you can host yourself.",
    summary:
      "A VPN platform and the control plane that runs it. WireGuard for speed, VLESS + Reality through Xray-core for networks that block VPNs, and a dashboard on Cloudflare Workers that manages every server.",
    reading: "Your traffic, inside the tunnel",
    facts: [
      { label: "Protocols", value: "WireGuard, VLESS + Reality" },
      { label: "Control plane", value: "Cloudflare Workers and PostgreSQL" },
      { label: "Servers", value: "One command on any Ubuntu machine" },
    ],
    path: [
      { name: "Browser", does: "Creates the WireGuard key pair and keeps the private half." },
      { name: "Control plane", does: "A Next.js app on Cloudflare Workers handles accounts, devices and server status." },
      { name: "Signed request", does: "Each command carries an HMAC signature, a timestamp and a one-time code." },
      { name: "Node agent", does: "Adds or removes the device, counts its bytes and enforces the monthly allowance." },
      { name: "Tunnel", does: "WireGuard on UDP 51820, or Xray on TCP 443, where it looks like ordinary HTTPS." },
    ],
    highlights: [
      {
        title: "Private keys stay in the browser",
        body: "The key pair is generated on the user’s device and only the public half is sent. A leak of the dashboard’s database would not expose a single WireGuard private key.",
      },
      {
        title: "Every command is signed",
        body: "Requests to a server are signed over the method, path, body, time and a one-time code. The secret is never sent, and a repeated request is refused.",
      },
      {
        title: "Tested on real machines",
        body: "CI runs the installer on fresh Ubuntu servers, both amd64 and arm64, then connects real WireGuard and VLESS clients through them.",
      },
      {
        title: "An agent with no dependencies",
        body: "The program on each server is a single Node.js file. There are no packages to update or to trust.",
      },
    ],
    stack: ["WireGuard", "Xray-core", "VLESS + Reality", "Cloudflare Workers", "Next.js 16", "Neon PostgreSQL", "Node.js", "Caddy", "GitHub Actions", "Vitest"],
    links: [
      { label: "Open NebulaVPN", href: "https://nebula-vpn.mosesadera777.workers.dev" },
      { label: "Source code", href: "https://github.com/mosesadera777-dev/nebula-vpn" },
    ],
  },
  {
    slug: "office-installer",
    name: "Office Installer",
    signal: "#b7a0f0",
    line: "Installs Office, and says what’s wrong when it can’t.",
    summary:
      "A PowerShell program that puts Office Home 2024 on a Windows 11 PC with a double-click. It uses Microsoft’s own deployment tool, checks the PC first, saves every file before it installs anything, and explains each problem in plain English.",
    reading: "Five steps, each one checked before the next",
    facts: [
      { label: "Installs", value: "Word, Excel, PowerPoint and OneNote" },
      { label: "Runs on", value: "Windows 11 Home and Pro" },
      { label: "Tested", value: "270 automated tests and a real PC" },
    ],
    path: [
      { name: "Check the PC", does: "Windows version, clock, internet, services, pending restarts and other running installers." },
      { name: "Look for saved files", does: "Complete files from an earlier run or a USB drive are used again." },
      { name: "Get the files", does: "Fetches Microsoft’s setup.exe and checks its signature, then saves all Office files and checks every one." },
      { name: "Remove old versions", does: "Only after a clear yes, and only once the new files are complete." },
      { name: "Install and check", does: "Installs from the saved files, then makes sure Word, Excel and PowerPoint are really there." },
    ],
    highlights: [
      {
        title: "All the files first, then the installation",
        body: "No Office is removed or installed until the whole download is saved and checked. An interrupted download continues where it stopped, and damaged files are fetched again.",
      },
      {
        title: "Signed by Microsoft, or it doesn’t run",
        body: "The signature on setup.exe is checked before every start. The file stays locked while it runs, so nobody can swap it in between.",
      },
      {
        title: "Only a clear yes counts",
        body: "An older Office is removed only if you answer yes. An empty or unclear answer is asked again, and no answer at all counts as no.",
      },
      {
        title: "Every stop says what to do",
        body: "Microsoft’s installer can stop with “Command not supported”, which doesn’t say what’s wrong. This one names the problem, lists the steps to fix it and writes a log without user names or the PC’s name.",
      },
    ],
    stack: ["PowerShell 5.1", "Office Deployment Tool", "Authenticode", "Windows API", "Pester"],
    links: [{ label: "See it on GitHub", href: "https://github.com/mosesadera777-dev/office-home-2024-installer" }],
    note: "An independent project, not made or supported by Microsoft. You need your own Office license.",
  },
];

/** Tools shared between the projects. `used` follows the order of PROJECTS. */
export const SHARED_STACK: readonly { tool: string; role: string; used: readonly [boolean, boolean, boolean, boolean, boolean] }[] = [
  { tool: "Cloudflare", role: "Hosting at the edge", used: [true, true, true, true, false] },
  { tool: "Next.js and TypeScript", role: "Interfaces and APIs", used: [true, false, true, true, false] },
  { tool: "PostgreSQL", role: "Neon and Supabase", used: [true, true, false, true, false] },
  { tool: "Web Crypto", role: "Signing and verification", used: [true, true, false, true, false] },
  { tool: "Scheduled and queued jobs", role: "Work that runs unattended", used: [true, true, false, false, false] },
  { tool: "Telegram Bot API", role: "Delivery and chat", used: [true, true, false, false, false] },
  { tool: "Workers AI", role: "Translation and tutoring", used: [false, true, false, false, false] },
  { tool: "HLS and Media Session", role: "Live audio", used: [false, false, true, false, false] },
  { tool: "WireGuard and Xray", role: "Encrypted networking", used: [false, false, false, true, false] },
  { tool: "PowerShell", role: "Checks and automation on Windows", used: [false, false, false, false, true] },
];
