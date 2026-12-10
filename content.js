/* =====================================================================
   VOX-LINK TERMINAL: YOUR CONTENT
   Everything the site says about you lives in this file.
   Edit the values below, save, and reload the page. You never need
   to touch script.js or style.css.
   ===================================================================== */

window.VOX = {
  // While true, the boot log notes that the dossier is still incomplete.
  // Set to false once you've filled in your details.
  incomplete: false,

  name: "Hakan Yiğit Çetinkaya",
  lang: "tr",                             // language of your name, so it capitalises as YİĞİT, not YIĞIT
  callsign: "ygtcet",                     // shown in the prompt: VOX://YGTCET>
  role: "Computer Science Student at VU Amsterdam",
  epithet: "Novitiate of the code-forges",   // flavour line after your role; set to "" to hide it

  // Put a photo next to index.html and write its file name here, e.g. "me.jpg".
  // It is tinted green automatically. Leave "" to show the cog sigil instead.
  photo: "me.jpg",

  facts: [
    ["Designation", "Hakan Yiğit Çetinkaya"],
    ["Function", "Computer Science student"],
    ["Sector", "VU Amsterdam"],
    ["Fields of study", "Cybersecurity, AI safety"],
    ["Data-vault", "github.com/ygtcet2021"]
  ],

  // One string per paragraph, e.g. "I build web software that is fast and hard to break."
  bio: [
    "Currently studying Computer Science at VU Amsterdam and delving into the world of cybersecurity and AI safety: how systems are attacked, how they are defended, and how to keep increasingly capable AI trustworthy.",
    "My daily machine runs Fedora Linux. When I'm not studying, I'm usually somewhere in the grim darkness of the 41st millennium, which is why this site greets you as a Warhammer 40,000 vox terminal."
  ],

  // level is 0–100. Example:
  // { group: "Lingua-technis (languages)", items: [["TypeScript", 90], ["Python", 78]] },
  skills: [
    { group: "Rites of the shell (Linux command line)", items: [
      ["Shell navigation", 65],    // ls, cd, cat, hidden and oddly named files
      ["Finding files", 55],       // find by size, owner and group
      ["Text search", 55],         // grep
      ["Pipes & redirects", 45],   // |, sort, uniq, strings, 2>/dev/null
      ["Decoding data", 35],       // base64
      ["SSH", 40]
    ] },
    { group: "Machines and tools", items: [
      ["Fedora Linux", 50],
      ["Git & GitHub", 30]
    ] }
  ],

  // Example:
  // { name: "Noosphere Relay", kind: "Real-time chat service", year: "2025", status: "Operational",
  //   text: "What it is and what you built.", link: "https://github.com/ygtcet2021/repo", linkText: "View source" },
  projects: [
    {
      name: "Vox-Link Terminal", kind: "Personal website", year: "2026", status: "Operational",
      text: "This site: a Warhammer 40,000 vox terminal with an old-CRT power-on, typed output and a working command line. Plain HTML, CSS and JavaScript on Cloudflare Workers, hardened with a strict Content Security Policy and security headers.",
      link: "https://github.com/ygtcet2021/Vox-terminal-introduction", linkText: "View source"
    },
    {
      name: "Bandit Wargame", kind: "Linux security training (OverTheWire)", year: "2026", status: "In progress: Level 11",
      text: "Working through OverTheWire's Bandit wargame, where every level hides the password to the next one on a Linux server. So far it has covered navigating the shell, finding files by their properties, searching and filtering text, and decoding data. Solutions stay private, as OverTheWire asks players not to publish spoilers.",
      link: "https://overthewire.org/wargames/bandit/", linkText: "About the wargame"
    }
  ],
  projectsNote: "Projects are in the works. Records will be inscribed here soon.",   // shown while the list is empty

  contactIntro: "Open a channel on any frequency below.",
  contacts: [
    { label: "Astropathic relay (email)", value: "ygtcet2021@gmail.com", href: "mailto:ygtcet2021@gmail.com", copy: true },
    { label: "Encrypted relay (Proton Mail)", value: "ygtcet03@pm.me", href: "mailto:ygtcet03@pm.me", copy: true },
    { label: "Data-vault (GitHub)", value: "github.com/ygtcet2021", href: "https://github.com/ygtcet2021" }
    // { label: "Guild register (LinkedIn)", value: "linkedin.com/in/you", href: "https://www.linkedin.com/in/you" }
  ],
  contactNote: "",
  // Contact form (the `transmit` command). This Turnstile site key is public by design;
  // the matching secret key lives only in Cloudflare. Leave empty to switch the form off.
  turnstileSiteKey: "0x4AAAAAAGojn-dM26_Cqhd5",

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
