# Vox-Link Terminal

A personal intro site styled as a green-phosphor cogitator terminal. It opens with an old CRT power-on: a dot of light, a beam across the screen, then the picture opening up out of the line.

## Make it yours

Open `content.js` and change the values: name, role, facts, bio, skills, projects, contacts, and the "thoughts for the day". Any list left empty shows an in-theme "awaiting inscription" placeholder. When you're done, set `incomplete: false`. That removes the "dossier incomplete" notice from the boot log.

To add a portrait, put the image next to `index.html` and set `photo: "me.jpg"`. It's tinted green automatically. Portraits look best on a dark or plain background, since a bright wall turns into a bright green block.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page structure |
| `content.js` | **Your content.** The only file you need to edit. |
| `style.css` | CRT look: phosphor glow, scanlines, vignette, beam |
| `script.js` | Power-on/off animation, typing engine, commands |
| `og.jpg` | The picture shown when the link is shared (WhatsApp, LinkedIn, Discord). The matching tags are at the top of `index.html`. |
| `src/worker.js` | The contact form's server side: checks each message and emails it (never published as a file) |

## Visitors can

- Click the menu, or type commands: `help`, `dossier` (`about`), `augmetics` (`skills`), `archives` (`projects`), `vox` (`contact`), `thought`, `date`, `audio`, `clear`, `shutdown`.
- Use Tab to complete a command and the Up/Down arrows to recall earlier ones.
- Press Esc, or click, to skip the typing. Pressing any key during the intro skips it.
- Link straight to a section: `yoursite/#archives`.
- Type `shutdown` to switch the tube off (line, dot, black). Any key turns it back on.
- Hidden commands: `praise`, `sudo`, `ls`, `whoami`, `hello`.
- Try to breach the sealed data-vault: type `vault` to begin, and `submit` to offer a key.
- Send you a message with `transmit`: it's in the menu, on the Vox-channel page, and has its own link, `yoursite/#transmit`.

The site respects "reduced motion": those visitors skip the animations and see the text instantly. Audio is off by default. The "Audio" button turns on synthesised key clicks and power sounds, and it needs no sound files.

## The vault puzzle

The site hides a small capture-the-flag puzzle. Its clues are spread across several of the site's files, and the solution is deliberately not written down here.

`script.js` stores only SHA-256 hashes of the answers, so reading the code does not give them away. If you change the key or a clue, recompute the values in `VAULT` in `script.js` (the comment above it explains each one) and update the matching clues.

## The contact form

`transmit` shows a form that posts to `/api/transmit`, handled by `src/worker.js`. The Worker emails each message to the two addresses in `wrangler.jsonc`, with Reply-To set to the visitor, so you can just press Reply.

Before a message is sent, the Worker checks, in order:
1. that it's a POST from this site's own pages, in JSON
2. the rate limit: 3 messages a minute per visitor
3. the size, and each field (no line breaks in the name or email, so nothing can be smuggled into the email's headers)
4. a hidden "honeypot" field that only bots fill in
5. Cloudflare Turnstile, verified server-side with the secret key

Setup, once, in the Cloudflare dashboard:
- **Email Routing** enabled on `hakancetinkaya.dev`, with both destination addresses verified. The Worker can only send to verified addresses.
- **A Turnstile widget** for the site's hostnames. Its *site key* goes in `turnstileSiteKey` in `content.js` (it's public by design). Its *secret key* goes in the Worker's settings as a secret named `TURNSTILE_SECRET`. Never put the secret key in the repo.

Leave `turnstileSiteKey` empty to switch the form off. Local testing: `npx wrangler dev` with a git-ignored `.dev.vars` file holding Cloudflare's test secret.

## Security

- **`_headers`** sets the site's security headers on Cloudflare: a strict Content Security Policy (scripts only from this site and Turnstile, no inline code, fonts only from Google Fonts), plus HSTS, `nosniff`, anti-framing, a referrer policy and a permissions policy. Check the result with [Mozilla's HTTP Observatory](https://developer.mozilla.org/en-US/observatory).
- **No inline scripts:** that's why the tiny pre-paint script lives in `boot.js` instead of inside `index.html`. Keep it that way, or the policy will block it.
- **Adding something external** (another font, an analytics script, an embedded video): add its host to the matching directive in `_headers`, or the browser will block it.
- **Custom domain later:** Cloudflare zone features that inject scripts (Rocket Loader, Email Address Obfuscation, automatic Web Analytics) will be blocked by the policy. Leave them off, or allow them in `_headers`.
- **`.well-known/security.txt`** tells people how to report a security problem. Its `Expires` date must stay less than a year ahead, so update it every year.

## Put it online (free)

- **GitHub Pages:** push these files to a repo, then go to Settings → Pages → deploy from the `main` branch.
- **Cloudflare Workers:** in the dashboard go to Workers & Pages → Create → import this GitHub repo, leave the build command empty and deploy. `wrangler.jsonc` and `.assetsignore` are already set up; the project name in the dashboard must stay `vox-terminal-introduction` (or change `name` in `wrangler.jsonc` to match).
- **Netlify:** drag the folder onto their "deploy" page.

It's plain HTML, CSS and JS, with no build step. Open `index.html` locally to preview it.

---
Unofficial fan-styled site. Warhammer 40,000 and related terms belong to Games Workshop; this project isn't affiliated with or endorsed by them.
