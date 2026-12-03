/* =====================================================================
   VOX-LINK TERMINAL: YOUR CONTENT
   Everything the site says about you lives in this file.
   Edit the values below, save, and reload the page. You never need
   to touch script.js or style.css.
   ===================================================================== */

window.VOX = {
  // Set to false once you've written your own details.
  // (It hides the "sample record" notice in the boot log.)
  sample: true,

  name: "Alex Varne",
  callsign: "avarne",                     // shown in the prompt: VOX://AVARNE>
  role: "Software Engineer",
  epithet: "Adept of the code-forges",    // flavour line under your name

  // Put a photo next to index.html and write its file name here, e.g. "me.jpg".
  // It is tinted green automatically. Leave "" to show the cog sigil instead.
  photo: "",

  facts: [
    ["Designation", "Alex Varne"],
    ["Function", "Full-stack software engineer"],
    ["Sector", "Hive City Tertius, remote-capable"],
    ["Service record", "6 standard years"],
    ["Status", "Active, open to new assignments"]
  ],

  bio: [
    "I build web software that is fast, readable and hard to break, from the database schema up to the last pixel of the interface.",
    "Outside the forge I restore old hardware, paint miniatures and argue about tabs versus spaces. I like small teams, clear problems, and code the next adept can understand without a séance."
  ],

  // level is 0–100
  skills: [
    { group: "Lingua-technis (languages)", items: [["TypeScript", 90], ["Python", 78], ["Go", 60], ["SQL", 74]] },
    { group: "Forge-tools (frameworks)",   items: [["React", 86], ["Node.js", 82], ["PostgreSQL", 70], ["Docker", 68]] },
    { group: "Rites of the craft",         items: [["System design", 72], ["Testing", 80], ["Technical writing", 84]] }
  ],

  projects: [
    {
      name: "Noosphere Relay", kind: "Real-time messaging service", year: "2025", status: "Operational",
      text: "A websocket chat backend with presence, typing indicators and message history for small teams. Node.js, Redis and PostgreSQL.",
      link: "https://github.com/yourname/noosphere-relay", linkText: "View source"
    },
    {
      name: "Cogitator UI Kit", kind: "Component library", year: "2024", status: "Operational",
      text: "Forty accessible React components with full keyboard support and dark mode, shared across three products.",
      link: "https://github.com/yourname/cogitator-ui", linkText: "View source"
    },
    {
      name: "Servitor CLI", kind: "Developer tool", year: "2024", status: "Maintained",
      text: "A command-line tool that scaffolds services, runs migrations and checks configuration before every deploy.",
      link: "https://github.com/yourname/servitor", linkText: "View source"
    },
    {
      name: "Astropath Notes", kind: "Personal project", year: "2023", status: "In the forge",
      text: "An offline-first notes app with full-text search and end-to-end encrypted sync between devices.",
      link: "", linkText: ""
    }
  ],

  contactIntro: "Open a channel on any frequency below.",
  contacts: [
    { label: "Astropathic relay (email)", value: "you@example.com", href: "mailto:you@example.com", copy: true },
    { label: "Data-vault (GitHub)",       value: "github.com/yourname", href: "https://github.com/yourname" },
    { label: "Guild register (LinkedIn)", value: "linkedin.com/in/yourname", href: "https://www.linkedin.com/in/yourname" }
  ],
  contactNote: "Transmissions are usually answered within two rotations of Terra.",

  // Scrolls along the bottom bar and answers the `thought` command.
  thoughts: [
    "A clean commit is a prayer answered.",
    "The bug you ignore today is the heresy you debug tomorrow.",
    "Trust the machine spirit, but read its logs.",
    "Blessed is the build that passes on the first rite.",
    "Documentation is the litany that outlives its author.",
    "An untested function is an open door to chaos.",
    "Comment your code. The next adept may be you.",
    "Even a servitor reads the error message."
  ]
};
