/* =====================================================================
   VOX-LINK TERMINAL: YOUR CONTENT
   Everything the site says about you lives in this file.
   Edit the values below, save, and reload the page. You never need
   to touch script.js or style.css.
   ===================================================================== */

window.VOX = {
  // While true, the boot log notes that the dossier is still incomplete.
  // Set to false once you've filled in your details.
  incomplete: true,

  name: "Hakan Yiğit Çetinkaya",
  lang: "tr",                             // language of your name, so it capitalises as YİĞİT, not YIĞIT
  callsign: "ygtcet",                     // shown in the prompt: VOX://YGTCET>
  role: "Function awaiting inscription",  // e.g. "Software Engineer"
  epithet: "",                            // flavour line after your role, e.g. "Adept of the code-forges"

  // Put a photo next to index.html and write its file name here, e.g. "me.jpg".
  // It is tinted green automatically. Leave "" to show the cog sigil instead.
  photo: "me.jpg",

  facts: [
    ["Designation", "Hakan Yiğit Çetinkaya"],
    ["Function", "Awaiting inscription"],
    ["Sector", "Awaiting inscription"],
    ["Data-vault", "github.com/ygtcet2021"]
  ],

  // One string per paragraph, e.g. "I build web software that is fast and hard to break."
  bio: [],

  // level is 0–100. Example:
  // { group: "Lingua-technis (languages)", items: [["TypeScript", 90], ["Python", 78]] },
  skills: [],

  // Example:
  // { name: "Noosphere Relay", kind: "Real-time chat service", year: "2025", status: "Operational",
  //   text: "What it is and what you built.", link: "https://github.com/ygtcet2021/repo", linkText: "View source" },
  projects: [],

  contactIntro: "Open a channel on any frequency below.",
  contacts: [
    { label: "Data-vault (GitHub)", value: "github.com/ygtcet2021", href: "https://github.com/ygtcet2021" }
    // { label: "Astropathic relay (email)", value: "you@example.com", href: "mailto:you@example.com", copy: true },
    // { label: "Guild register (LinkedIn)", value: "linkedin.com/in/you", href: "https://www.linkedin.com/in/you" }
  ],
  contactNote: "",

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
