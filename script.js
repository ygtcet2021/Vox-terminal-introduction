/* Vox-link terminal: CRT power-on, typed output and the rites of command.
   Your words live in content.js; nothing here needs editing. */
(() => {
  'use strict';
  window.__vox = true;

  const V = window.VOX || {};
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const crt = $('#crt'), out = $('#out'), input = $('#cmd'), form = $('#prompt'), flash = $('#flash');
  const pwr = $('#pwr'), beam = pwr.querySelector('.beam'), dot = pwr.querySelector('.dot'), halo = pwr.querySelector('.halo');
  const wake = $('#wake'), snd = $('#snd'), wave = $('#wave'), tick = $('#tick');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(pointer: fine)').matches;

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const url = u => (/^\s*(javascript|vbscript):/i.test(String(u)) ? '#' : String(u || '#'));
  const pad = (n, l = 3) => String(n).padStart(l, '0');
  const pick = a => a[Math.floor(Math.random() * a.length)];

  const NAME = V.name || 'Unnamed adept';
  const LANG = V.lang ? String(V.lang) : '';
  const upper = t => { try { return LANG ? t.toLocaleUpperCase(LANG) : t.toUpperCase(); } catch (e) { return t.toUpperCase(); } };
  const PS = `VOX://${esc(upper(String(V.callsign || NAME.split(/\s+/)[0] || 'guest')))}&gt;`;
  const THOUGHTS = V.thoughts && V.thoughts.length ? V.thoughts : ['Trust the machine spirit, but read its logs.'];
  const SIGIL = `<svg viewBox="-50 -50 100 100" aria-hidden="true"><g class="cog">${
    Array.from({ length: 12 }, (_, i) => `<rect fill="currentColor" x="-4.6" y="-47" width="9.2" height="13" rx="1.5" transform="rotate(${i * 30})"/>`).join('')
  }<circle r="33" fill="none" stroke="currentColor" stroke-width="7.5"/></g><circle r="24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 3"/><circle r="15" fill="none" stroke="currentColor" stroke-width="3"/><circle fill="currentColor" r="5.5"/><path d="M-28 0H-19M19 0H28M0-28V-19M0 19V28" stroke="currentColor" stroke-width="2.2"/></svg>`;

  /* ---------- Imperial date: check number, year fraction, year, millennium ---------- */
  function imperialDate(d = new Date()) {
    const y = d.getFullYear(), s = new Date(y, 0, 1), e = new Date(y + 1, 0, 1);
    const f = Math.min(999, Math.floor((d - s) / (e - s) * 1000));
    return `0 ${pad(f)} ${pad(y % 1000)}.M${Math.floor(y / 1000) + 1}`;
  }

  /* ---------- vox audio (off by default, synthesised, no files) ---------- */
  const sfx = (() => {
    let ctx = null, on = false, last = 0, nbuf = null;
    try { on = localStorage.getItem('vox-audio') === '1'; } catch (e) { /* storage unavailable */ }
    const get = () => {
      if (!ctx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        try { ctx = new C(); } catch (e) { return null; }
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    };
    const ready = () => (on && get() && ctx.state === 'running' ? ctx : null);
    function tone(f0, f1, dur, type = 'sine', vol = .06, at = 0) {
      const c = ready(); if (!c) return;
      const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f0, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      o.connect(g).connect(c.destination);
      o.start(t); o.stop(t + dur + .03);
    }
    function hiss(dur, vol = .05, freq = 3000, at = 0) {
      const c = ready(); if (!c) return;
      if (!nbuf) {
        nbuf = c.createBuffer(1, Math.floor(c.sampleRate * .5), c.sampleRate);
        const d = nbuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = nbuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = .8;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(f).connect(g).connect(c.destination);
      s.start(t); s.stop(t + dur + .03);
    }
    return {
      get on() { return on; },
      set(v) { on = v; try { localStorage.setItem('vox-audio', v ? '1' : '0'); } catch (e) { /* ignore */ } if (v) get(); },
      unlock() { if (on) get(); },
      tick() { const n = performance.now(); if (n - last < 40) return; last = n; hiss(.025, .035, 2400 + Math.random() * 1800); },
      key() { hiss(.035, .05, 1700); },
      powerOn() { tone(58, 36, .5, 'sine', .25); hiss(.35, .06, 900); tone(7800, 7600, 1.6, 'sine', .006, .2); },
      powerOff() { tone(1400, 45, .42, 'sine', .08); hiss(.16, .04, 1200); },
      err() { tone(140, 120, .12, 'square', .04); tone(110, 95, .16, 'square', .04, .15); },
      ok() { tone(660, 660, .07, 'square', .025); tone(990, 990, .09, 'square', .025, .08); }
    };
  })();

  /* ---------- carrier wave instrument ---------- */
  const wx = wave.getContext('2d');
  let act = .15, dpr = 1;
  function drawWave(t) {
    const W = wave.width, H = wave.height;
    if (W && H) {
      wx.clearRect(0, 0, W, H);
      wx.strokeStyle = 'rgba(77,255,136,.16)'; wx.lineWidth = 1;
      wx.beginPath();
      for (let i = 1; i < 8; i++) { const x = Math.round(W * i / 8) + .5; wx.moveTo(x, 0); wx.lineTo(x, H); }
      wx.moveTo(0, Math.round(H / 2) + .5); wx.lineTo(W, Math.round(H / 2) + .5);
      wx.stroke();
      const a = H * (.08 + act * .4);
      wx.beginPath();
      for (let x = 0; x <= W; x += 2 * dpr) {
        const u = x / W, env = Math.sin(Math.PI * u);
        const y = H / 2 + env * a * (Math.sin(u * 22 + t / 260) * .6 + Math.sin(u * 61 - t / 140) * .3 + (Math.random() - .5) * act * .9);
        if (x) wx.lineTo(x, y); else wx.moveTo(x, y);
      }
      wx.strokeStyle = '#4dff88'; wx.lineWidth = 1.6 * dpr;
      wx.shadowColor = '#4dff88'; wx.shadowBlur = 8 * dpr;
      wx.stroke(); wx.shadowBlur = 0;
    }
    act += (.12 - act) * .05;
    if (!RM) requestAnimationFrame(drawWave);
  }
  const waveRO = new ResizeObserver(() => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    wave.width = Math.round(wave.clientWidth * dpr);
    wave.height = Math.round(wave.clientHeight * dpr);
    if (RM) drawWave(0);
  });
  waveRO.observe(wave);

  /* ---------- status bar ---------- */
  const t0 = Date.now();
  let moodTimer = 0;
  function mood(text, ms) {
    $('#ms').textContent = text;
    clearTimeout(moodTimer);
    if (ms) moodTimer = setTimeout(() => { $('#ms').textContent = 'Content'; }, ms);
  }
  function clock() {
    const s = Math.floor((Date.now() - t0) / 1000);
    $('#up').textContent = [s / 3600, s / 60 % 60, s % 60].map(v => pad(Math.floor(v), 2)).join(':');
    $('#idate').textContent = imperialDate();
  }
  let ti = Math.floor(Math.random() * THOUGHTS.length);
  const nextThought = () => { tick.textContent = `+++ Thought for the day: ${THOUGHTS[ti++ % THOUGHTS.length]} +++`; };
  const syncSnd = () => { snd.textContent = `Audio: ${sfx.on ? 'on' : 'off'}`; snd.setAttribute('aria-pressed', String(sfx.on)); };

  /* ---------- typing engine ---------- */
  let fast = false, busy = false, follow = true, anchor = null, pending = 0, chain = Promise.resolve();
  let state = 'cold', introSkip = false;
  const wakers = new Set();
  function nap(ms, skipped) {
    if (skipped()) return Promise.resolve();
    return new Promise(r => {
      const done = () => { clearTimeout(id); wakers.delete(done); r(); };
      const id = setTimeout(done, ms);
      wakers.add(done);
    });
  }
  const sleep = ms => nap(ms, () => fast || RM);
  const skip = () => { fast = true; [...wakers].forEach(f => f()); };
  const caret = document.createElement('span');
  caret.className = 'caret';
  caret.setAttribute('aria-hidden', 'true');
  const toBottom = () => {
    if (!follow) return;
    out.scrollTop = anchor && anchor.isConnected ? Math.min(out.scrollHeight, anchor.offsetTop - 12) : out.scrollHeight;
  };

  // Types every text node inside `el` in document order. An ancestor with data-cps sets its own speed.
  function typeInto(el, cps) {
    const nodes = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (!n.nodeValue.trim()) continue;
      const own = n.parentElement.closest('[data-cps]');
      nodes.push([n, n.nodeValue, own && el.contains(own) ? +own.dataset.cps : cps]);
      n.nodeValue = '';
    }
    if (!nodes.length) return Promise.resolve();
    return new Promise(res => {
      let i = 0, pos = 0, carry = 0, last = performance.now();
      nodes[0][0].after(caret);
      const finish = () => {
        for (; i < nodes.length; i++) nodes[i][0].nodeValue = nodes[i][1];
        caret.remove(); toBottom(); res();
      };
      const step = now => {
        if (fast) return finish();
        carry += Math.min(100, now - last) * nodes[i][2] / 1000;
        last = now;
        let k = Math.floor(carry);
        carry -= k;
        if (k) { act = Math.min(1, act + .05); sfx.tick(); }
        while (k > 0 && i < nodes.length) {
          const [node, full] = nodes[i], take = Math.min(k, full.length - pos);
          pos += take; k -= take;
          node.nodeValue = full.slice(0, pos);
          if (pos >= full.length) { i++; pos = 0; if (i < nodes.length) nodes[i][0].after(caret); }
        }
        toBottom();
        if (i >= nodes.length) { caret.remove(); res(); } else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  async function emit(html, o = {}) {
    const el = document.createElement(o.tag || 'div');
    if (o.cls) el.className = o.cls;
    el.innerHTML = html;
    (o.parent || out).appendChild(el);
    if (o.type === false || fast || RM) { toBottom(); return el; }
    await typeInto(el, o.cps || 520);
    return el;
  }

  function enqueue(fn) {
    pending++;
    if (busy) skip();
    chain = chain.then(async () => {
      busy = true; fast = pending > 1; follow = true; anchor = null;
      out.setAttribute('aria-busy', 'true');
      try { await fn(); } catch (e) { console.error(e); }
      busy = false; pending--;
      out.setAttribute('aria-busy', 'false');
      const a = document.activeElement;
      if (!pending && state === 'on' && FINE && (a === document.body || a === input || !a)) input.focus({ preventScroll: true });
    });
    return chain;
  }
  const run = (cmd, auto) => enqueue(() => exec(cmd, auto));

  async function autotype(t) {
    if (fast || RM || input.value) return;
    let mine = '';
    for (const ch of t) {
      if (fast) break;
      mine += ch; input.value = mine;
      sfx.key(); act = Math.min(1, act + .12);
      await sleep(50 + Math.random() * 45);
    }
    await sleep(180);
    if (input.value === mine) input.value = '';
  }

  async function clearScreen() {
    if (out.children.length && !fast && !RM) {
      out.classList.add('glitch');
      await nap(170, () => false);
    }
    out.innerHTML = '';
    out.classList.remove('glitch');
    out.scrollTop = 0;
  }

  /* ---------- section pages ---------- */
  const hd = (t, r) => `<span class="inv">${t}</span><span class="rule"></span>${r ? `<span class="dim">${r}</span>` : ''}`;
  const navl = keys => `<span class="dim">Continue:</span> ${keys.map(k => `<button type="button" class="btn" data-cmd="${k}">${CMDS[k].label}</button>`).join(' ')}`;
  const sig = [...NAME].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16).slice(-4).toUpperCase();

  function pict() {
    if (V.photo) {
      return `<figure class="pict"><img src="${esc(url(V.photo))}" alt="Portrait of ${esc(NAME)}"><figcaption>Pict-capture 0x${sig}</figcaption></figure>`;
    }
    return `<figure class="pict none"><div class="ph">${SIGIL}</div><figcaption>No pict-capture on file</figcaption></figure>`;
  }

  async function dossier() {
    await emit(hd('Personnel dossier', 'Clearance: vermillion'), { cls: 'hd' });
    const facts = (V.facts || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('');
    await emit(
      `<div class="who"><h1 class="name" data-cps="34"${LANG ? ` lang="${esc(LANG)}"` : ''}>${esc(NAME)}</h1>` +
      `<div class="role">${esc(V.role || '')}${V.epithet ? ` <span class="dim">// ${esc(V.epithet)}</span>` : ''}</div>` +
      `${facts ? `<dl class="facts">${facts}</dl>` : ''}</div>${pict()}`,
      { cls: 'dos', cps: 420 });
    await emit('&gt; Biographical transcript', { cls: 'sub' });
    if (V.bio && V.bio.length) for (const p of V.bio) await emit(esc(p), { tag: 'p', cps: 700 });
    else await emit('++ Transcript awaiting inscription ++', { tag: 'p', cls: 'dim' });
    await emit(navl(SITE_KEY ? ['augmetics', 'archives', 'transmit'] : ['augmetics', 'archives', 'vox']), { cls: 'nav' });
  }

  async function augmetics() {
    await emit(hd('Augmetics', 'Installed cognitive rites'), { cls: 'hd' });
    if (!(V.skills && V.skills.length)) await emit('++ No augmetics on record. Awaiting inscription. ++', { tag: 'p', cls: 'dim' });
    for (const g of V.skills || []) {
      await emit(`-- ${esc(g.group)} --`, { cls: 'sub' });
      for (const [n, l] of g.items || []) {
        const v = Math.max(0, Math.min(100, Math.round(+l || 0)));
        const r = await emit(
          `<span class="n">${esc(n)}</span><span class="bar" role="meter" aria-label="${esc(n)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v}"><b></b></span><span class="pc">${v}%</span>`,
          { cls: 'sk', cps: 600 });
        requestAnimationFrame(() => { r.querySelector('b').style.width = v + '%'; });
        await sleep(60);
      }
    }
    await emit(navl(['archives', 'vox', 'dossier']), { cls: 'nav' });
  }

  async function archives() {
    const P = V.projects || [];
    await emit(hd('Data-archives', P.length ? `${P.length} sanctioned record${P.length === 1 ? '' : 's'}` : 'In the forge'), { cls: 'hd' });
    if (!P.length) await emit(`++&nbsp;${esc(V.projectsNote || 'No records inscribed yet. Awaiting inscription.')}&nbsp;++`, { tag: 'p', cls: 'dim' });
    const grid = await emit('', { cls: 'cards', type: false });
    for (const [i, p] of P.entries()) {
      const meta = [p.kind, p.year].filter(Boolean).map(esc).join(' // ');
      await emit(
        `<div class="rh"><span class="inv">Record ${pad(i + 1)}</span><span class="st">${esc(p.status || '')}</span></div>` +
        `<h3 class="rn">${esc(p.name)}</h3>${meta ? `<div class="dim">${meta}</div>` : ''}<p>${esc(p.text || '')}</p>` +
        (p.link ? `<a href="${esc(url(p.link))}" target="_blank" rel="noopener">&gt;&gt; ${esc(p.linkText || 'Access record')}</a>` : ''),
        { cls: 'card', tag: 'article', parent: grid, cps: 760 });
    }
    await emit(navl(['vox', 'dossier', 'augmetics']), { cls: 'nav' });
  }

  async function vox() {
    await emit(hd('Vox-channel', 'Open frequencies'), { cls: 'hd' });
    if (SITE_KEY) {
      await emit('<button type="button" class="btn cta" data-cmd="transmit">&gt;&gt; Transmit a message</button>' +
        '<span class="dim">Straight from this terminal to the operator\'s inbox.</span>', { cls: 'nav' });
    }
    if (V.contactIntro) await emit(esc(V.contactIntro), { tag: 'p' });
    if (!(V.contacts && V.contacts.length)) await emit('++ No frequencies inscribed ++', { tag: 'p', cls: 'dim' });
    for (const c of V.contacts || []) {
      const ext = /^https?:/i.test(c.href || '');
      const val = c.href
        ? `<a href="${esc(url(c.href))}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(c.value)}</a>`
        : `<span>${esc(c.value)}</span>`;
      await emit(
        `<span class="l">${esc(c.label)}</span><span class="v">${val}${c.copy ? ` <button type="button" class="btn cp" data-copy="${esc(c.value)}">Copy</button>` : ''}</span>`,
        { cls: 'ct', cps: 600 });
    }
    if (V.contactNote) await emit(esc(V.contactNote), { tag: 'p', cls: 'dim' });
    await emit('+++ End of transmission. The Omnissiah protects. +++', { cls: 'ok' });
  }

  /* ---------- small rites ---------- */
  async function help() {
    await emit(hd('Rites of command'), { cls: 'hd' });
    for (const [k, c] of Object.entries(CMDS)) {
      if (c.hidden) continue;
      await emit(`<button type="button" class="c" data-cmd="${k}">${k}</button><span class="al">${esc((c.alias || []).slice(0, 2).join(', '))}</span><span>${c.desc}</span>`, { cls: 'hl', cps: 900 });
    }
    await emit('Tab completes a rite. Up and down recall earlier ones. Esc or a click hastens the cogitator.', { tag: 'p', cls: 'dim' });
  }
  const thought = () => emit(`+++ Thought for the day: ${esc(pick(THOUGHTS))} +++`, { cls: 'ok' });
  const date = () => emit(`Imperial date ${imperialDate()} <span class="dim">// Terran calendar ${esc(new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }))}</span>`);
  let blessings = 0;
  async function praise() {
    blessings++; sfx.ok(); mood('Pleased', 12000);
    if (!RM) document.querySelectorAll('.led').forEach(l => l.animate([{ transform: 'scale(1.8)' }, { transform: 'scale(1)' }], { duration: 400, iterations: 3 }));
    await emit(`The machine spirit is pleased. +1 blessing <span class="dim">(${blessings} this session)</span>`, { cls: 'ok' });
  }
  async function heresy() {
    sfx.err(); mood('Wrathful', 8000);
    if (!RM) {
      crt.animate([{ transform: 'none' }, { transform: 'translate(-8px,3px)' }, { transform: 'translate(7px,-4px)' }, { transform: 'translate(-5px,2px)' }, { transform: 'translate(3px,-1px)' }, { transform: 'none' }], { duration: 380 });
      crt.animate([{ filter: 'none' }, { filter: 'hue-rotate(-140deg) saturate(1.6)' }, { filter: 'none' }], { duration: 900 });
    }
    await emit('++ Heresy detected ++ Elevated rites are reserved for the Fabricator-General. A servitor has been dispatched to your location.', { cls: 'warn' });
  }
  const ls = () => emit(['dossier.rec', 'augmetics.rec', 'archives.rec', 'vox.chn'].map(f => `<button type="button" class="c" data-cmd="${f.split('.')[0]}">${f}</button>`).join(' '), { cls: 'lsrow' });
  const whoami = () => emit(`A guest at ${esc(NAME)}'s cogitator. Unverified, but tolerated.`);
  const hello = () => emit('Greetings, traveller. Enter <button type="button" class="c" data-cmd="help">help</button> to see the rites of command.');
  async function audio() {
    sfx.set(!sfx.on); syncSnd();
    await emit(`Vox audio ${sfx.on ? 'engaged' : 'silenced'}.`);
  }
  /* ---------- the sealed vault: a small hidden puzzle ----------
     Only hashes are stored here, so reading this file does not give the answers away.
     FLAG_HASH: SHA-256 of the whole key.
     WORD_HASH: SHA-256 of "vox-unseal:" + the unseal word (lowercase).
     FRAG:      the last fragment, XORed with SHA-256 of "vox-fragment:" + the word. */
  const VAULT = {
    FLAG_HASH: '3081cb4e60fed60f978a37ace1c36af7d28569a20f3920fd09e765f825221e30',
    WORD_HASH: 'd4c5dbedfd940800be5390575c9036878383f771bc0b338f2b591d199a3897ad',
    FRAG: 'a4a1c3ce3d7322f6'
  };
  const hasCrypto = () => !!(window.crypto && crypto.subtle && window.TextEncoder);
  const sha256 = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  const breached = () => { try { return localStorage.getItem('vox-vault') === '1'; } catch (e) { return false; } };
  const noCrypto = () => emit('++ This cogitator lacks the cryptographic rites. Open the site over https. ++', { cls: 'warn' });
  const rejected = async msg => { sfx.err(); mood('Agitated', 6000); await emit(`++ ${msg} ++`, { cls: 'warn' }); };

  async function vault() {
    await emit(hd('Sealed data-vault', breached() ? 'Status: breached' : 'Status: sealed'), { cls: 'hd' });
    await emit('A data-vault lies hidden in this cogitator. Its key was broken into four fragments and scattered across the machine.', { tag: 'p' });
    await emit('Begin where every adept begins: read the source.', { tag: 'p' });
    await emit('When the key is whole, offer it here: <span class="cmdtxt">submit VOX{...}</span>', { tag: 'p', cls: 'dim' });
  }
  async function unseal(a) {
    const w = String(a || '').trim().toLowerCase();
    if (!w) { await rejected('Unseal what? The vault demands a word.'); return; }
    if (!hasCrypto()) { await noCrypto(); return; }
    if (hex(await sha256('vox-unseal:' + w)) !== VAULT.WORD_HASH) { await rejected('The word is wrong. The seal holds.'); return; }
    const k = await sha256('vox-fragment:' + w);
    const frag = String.fromCharCode(...VAULT.FRAG.match(/../g).map((h, i) => parseInt(h, 16) ^ k[i]));
    sfx.ok(); mood('Intrigued', 10000);
    await emit('The seal shudders. A last fragment surfaces from the noise:', { tag: 'p' });
    await emit(`Fragment IV of IV: <span class="cmdtxt">${esc(frag)}</span>`, { cls: 'ok' });
    await emit('Join all four in order and <span class="cmdtxt">submit</span> the whole key.', { tag: 'p', cls: 'dim' });
  }
  async function submit(a) {
    const key = String(a || '').trim().replace(/^vox\{/i, 'VOX{');
    if (!key) {
      await emit('Submit what? Usage: <span class="cmdtxt">submit VOX{...}</span>. Enter <button type="button" class="c" data-cmd="vault">vault</button> to learn more.', { cls: 'warn' });
      return;
    }
    if (!hasCrypto()) { await noCrypto(); return; }
    if (hex(await sha256(key)) !== VAULT.FLAG_HASH) { await rejected('Key rejected. The vault remains sealed.'); return; }
    try { localStorage.setItem('vox-vault', '1'); } catch (e) { /* storage unavailable */ }
    sfx.ok(); mood('Exultant', 30000);
    if (!RM) {
      document.querySelectorAll('.led').forEach(l => l.animate([{ transform: 'scale(1.8)' }, { transform: 'scale(1)' }], { duration: 400, iterations: 5 }));
      crt.animate([{ filter: 'none' }, { filter: 'brightness(1.6) saturate(1.4)' }, { filter: 'none' }], { duration: 700 });
    }
    await emit(hd('Vault breached', 'Key accepted'), { cls: 'hd' });
    await emit('The machine spirit yields. Few adepts read this far into the cogitator. Well done.', { tag: 'p' });
    if (SITE_KEY) {
      await emit('Tell the operator you made it through:', { tag: 'p' });
      await emit('<button type="button" class="btn" data-cmd="transmit I breached the vault.">Transmit</button>', { cls: 'nav' });
    } else {
      await emit('Tell the operator you made it through: open the vox-channel and send word.', { tag: 'p' });
      await emit(navl(['vox']), { cls: 'nav' });
    }
  }

  /* ---------- transmit: the contact form ----------
     Posts to /api/transmit (src/worker.js), which checks everything again and emails the operator.
     The Turnstile script is only fetched when someone opens the form. */
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const SITE_KEY = LOCAL ? '1x00000000000000000000AA' : String(V.turnstileSiteKey || ''); // local: Cloudflare's test key
  let tsLoad = null;
  function loadTurnstile() {
    if (window.turnstile) return Promise.resolve(window.turnstile);
    if (!tsLoad) {
      tsLoad = new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        s.onload = () => (window.turnstile ? res(window.turnstile) : rej(new Error('turnstile')));
        s.onerror = () => { tsLoad = null; rej(new Error('turnstile')); };
        document.head.appendChild(s);
      });
    }
    return tsLoad;
  }
  const TX_ERR = {
    rate: 'Too many transmissions. Wait a minute, then try again.',
    invalid: 'Enter a name, a valid email address and a message.',
    challenge: 'The machine-spirit check failed. Complete it again, then resend.',
    unconfigured: 'The relay is not consecrated yet. Use the vox-channel addresses instead.',
    network: 'The vox-link dropped. Check your connection and try again.'
  };

  async function transmit(prefill) {
    await emit(hd('Transmit', 'Direct vox to the operator'), { cls: 'hd' });
    if (!SITE_KEY) {
      await emit('++ The relay is not consecrated yet. Use the <button type="button" class="c" data-cmd="vox">vox-channel</button> addresses for now. ++', { cls: 'warn' });
      return;
    }
    await emit('Your words go straight to the operator\'s inbox. Leave a return frequency (your email) so a reply can find you.', { tag: 'p' });
    const f = await emit(
      '<label><span>Designation (name)</span><input name="name" maxlength="80" autocomplete="name" required></label>' +
      '<label><span>Return frequency (email)</span><input name="email" type="email" maxlength="254" autocomplete="email" required></label>' +
      '<label><span>Message</span><textarea name="message" maxlength="2000" rows="5" required></textarea></label>' +
      '<label class="hp" aria-hidden="true">Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label>' +
      '<div class="ts"></div>' +
      '<div class="row"><button type="submit" class="btn">Transmit</button><span class="st" role="status"></span></div>',
      { tag: 'form', cls: 'tx', cps: 900 });
    f.noValidate = true;
    const field = n => f.elements.namedItem(n);
    const st = f.querySelector('.st'), btn = f.querySelector('[type=submit]');
    const say = (t, cls) => { st.textContent = t; st.className = `st ${cls || ''}`; };
    if (prefill) field('message').value = prefill;
    let token = '', wid = null;
    try {
      const ts = await loadTurnstile();
      wid = ts.render(f.querySelector('.ts'), {
        sitekey: SITE_KEY, action: 'transmit', theme: 'dark', size: 'flexible',
        callback: t => { token = t; },
        'expired-callback': () => { token = ''; },
        'error-callback': () => { token = ''; say('The machine-spirit check could not load. Reload the page, or use the vox-channel.', 'warn'); }
      });
    } catch (e) {
      say('The machine-spirit check could not load. Use the vox-channel addresses instead.', 'warn');
    }
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (btn.disabled) return;
      const name = field('name').value.trim(), email = field('email').value.trim(), message = field('message').value.trim();
      if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { sfx.err(); say(TX_ERR.invalid, 'warn'); return; }
      if (!token) { say('Complete the machine-spirit check first.', 'warn'); return; }
      btn.disabled = true; say('Transmitting...');
      let res;
      try {
        const r = await fetch('/api/transmit', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, message, website: field('website').value, token })
        });
        res = await r.json().catch(() => ({}));
        if (!r.ok && !res.error) res.error = `http-${r.status}`;
      } catch (err) { res = { error: 'network' }; }
      if (res && res.ok) {
        sfx.ok(); mood('Pleased', 12000);
        f.querySelectorAll('input,textarea,button').forEach(x => { x.disabled = true; });
        try { window.turnstile.remove(wid); } catch (err) { /* already gone */ }
        say('Sent.', 'ok');
        enqueue(() => emit('+++ Transmission received. The operator will answer on your return frequency. +++', { cls: 'ok' }));
        return;
      }
      sfx.err();
      const code = (res && res.error) || 'unknown';
      say(TX_ERR[code] || `The relay failed (code: ${code}). Use the vox-channel addresses instead.`, 'warn');
      token = '';
      try { window.turnstile.reset(wid); } catch (err) { /* no widget */ }
      btn.disabled = false;
    });
    if (FINE) field('name').focus({ preventScroll: true });
  }

  async function unknown(w) {
    sfx.err(); mood('Agitated', 6000);
    await emit(`++ Unrecognised rite "${esc(w)}". The machine spirit is displeased. Enter <button type="button" class="c" data-cmd="help">help</button> for the litany. ++`, { cls: 'warn' });
  }

  const CMDS = {
    dossier: { section: true, label: 'Dossier', alias: ['about', 'me'], desc: 'Personnel record of the operator', run: dossier },
    augmetics: { section: true, label: 'Augmetics', alias: ['skills', 'stack'], desc: 'Installed cognitive rites (skills)', run: augmetics },
    archives: { section: true, label: 'Archives', alias: ['projects', 'work'], desc: 'Records of sanctioned work (projects)', run: archives },
    vox: { section: true, label: 'Vox-channel', alias: ['contact', 'email'], desc: 'Open a channel to the operator', run: vox },
    transmit: { section: true, label: 'Transmit', alias: ['message', 'msg', 'write'], desc: 'Send a message straight to the operator', run: transmit },
    help: { label: 'Rites', alias: ['?', 'rites', 'commands'], desc: 'This litany of commands', run: help },
    thought: { alias: ['quote'], desc: 'Receive a thought for the day', run: thought },
    date: { alias: ['time'], desc: 'Current Imperial date', run: date },
    audio: { alias: ['sound'], desc: 'Engage or silence vox audio', run: audio },
    vault: { alias: ['ctf', 'puzzle'], desc: 'A sealed data-vault. Can you breach it?', run: vault },
    submit: { alias: ['key'], desc: 'Offer a key to the sealed vault', run: submit },
    unseal: { hidden: true, run: unseal },
    clear: { alias: ['cls', 'purge'], desc: 'Purge the screen', run: async () => { out.innerHTML = ''; } },
    shutdown: { alias: ['exit', 'logout', 'off'], desc: 'Sever the vox-link', run: () => powerOff() },
    praise: { hidden: true, alias: ['omnissiah', 'pray'], run: praise },
    sudo: { hidden: true, alias: ['heresy', 'su', 'root'], run: heresy },
    ls: { hidden: true, alias: ['dir'], run: ls },
    whoami: { hidden: true, run: whoami },
    echo: { hidden: true, run: a => emit(esc(a) || '&nbsp;') },
    hello: { hidden: true, alias: ['hi', 'greetings'], run: hello }
  };
  const ALIAS = {};
  for (const [k, c] of Object.entries(CMDS)) { ALIAS[k] = k; (c.alias || []).forEach(a => { ALIAS[a] = k; }); }

  function setActive(k) {
    document.querySelectorAll('#menu [data-cmd]').forEach(b => {
      if (b.dataset.cmd === k) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    try { if (location.hash.slice(1) !== k) history.replaceState(null, '', '#' + k); } catch (e) { /* sandboxed */ }
  }
  function fromHash() {
    let h = '';
    try { h = decodeURIComponent(location.hash.slice(1)).toLowerCase(); } catch (e) { return null; }
    const k = ALIAS[h];
    return k && CMDS[k].section ? k : null;
  }

  async function exec(line, auto) {
    line = String(line).trim();
    if (auto) await autotype(line);
    const [w = '', ...rest] = line.split(/\s+/);
    const k = ALIAS[w.toLowerCase()];
    const c = k ? CMDS[k] : null;
    const echo = async () => {
      anchor = null;
      anchor = await emit(`<span class="ps">${PS}</span> <span class="cmdtxt">${esc(line)}</span>`, { cls: 'echo', type: false });
    };
    if (c && c.section) {
      await clearScreen();
      await echo();
      setActive(k);
      await c.run(rest.join(' '));
      return;
    }
    await echo();
    if (!line) return;
    if (c) await c.run(rest.join(' ')); else await unknown(w);
  }

  /* ---------- boot log ---------- */
  async function progress(label, ms) {
    const el = await emit(`<span class="n">${esc(label)}</span><span class="bar"><b></b></span><span class="pc">0%</span>`, { cls: 'sk', cps: 480 });
    const b = el.querySelector('b'), pc = el.querySelector('.pc'), start = performance.now();
    b.style.transition = 'none';
    let cur = 0;
    await new Promise(res => {
      const f = now => {
        const p = fast || RM ? 1 : Math.min(1, (now - start) / ms);
        cur = p >= 1 ? 100 : Math.max(cur, Math.min(99, Math.floor(p * 20 + Math.random() * .8) * 5));
        b.style.width = cur + '%'; pc.textContent = cur + '%';
        act = Math.min(1, act + .03);
        if (cur >= 100) res(); else requestAnimationFrame(f);
      };
      requestAnimationFrame(f);
    });
  }

  async function boot(again) {
    out.innerHTML = '';
    if (again) {
      await emit('+++ Vox-link re-established +++', { cls: 'ok' });
      await sleep(450);
    } else {
      await emit(`Cogitator core MK-IV // rite of awakening // ${imperialDate()}`, { cls: 'dim', cps: 600 });
      await sleep(260);
      const steps = [
        ['Anointing vox-emitters with sacred unguents', 'Done'],
        ['Reciting the litany of ignition', 'Done'],
        ['Consulting the machine spirit', 'Content'],
        ['Noospheric handshake', 'Secure'],
        [`Locating dossier: ${NAME}`, 'Found']
      ];
      for (const [a, b] of steps) {
        await emit(`<span class="a">${esc(a)}</span><i></i><b>[${b}]</b>`, { cls: 'ldr', cps: 460 });
        await sleep(110 + Math.random() * 230);
      }
      await progress('Decrypting', 1100);
      if (V.incomplete || V.sample) await emit('++ Notice: dossier incomplete. Inscribe the rest in content.js ++', { cls: 'warn' });
      await emit('+++ Vox-link established. Praise the Omnissiah. +++', { cls: 'ok' });
      await sleep(950);
    }
    await exec(fromHash() || 'dossier', true);
  }

  /* ---------- the tube: power on / power off ---------- */
  const held = [];
  function A(el, kf, o) {
    const a = el.animate(kf, introSkip && state === 'intro' ? { ...o, duration: 1, delay: 0 } : o);
    held.push(a);
    return a.finished.catch(() => {});
  }
  const resetAnims = () => held.splice(0).forEach(a => { try { a.cancel(); } catch (e) { /* ignore */ } });
  const isleep = ms => nap(ms, () => introSkip);
  function skipIntro() {
    if (state !== 'intro' || introSkip) return;
    introSkip = true;
    held.forEach(a => { try { if (a.playState !== 'finished') a.finish(); } catch (e) { /* ignore */ } });
    [...wakers].forEach(f => f());
  }

  async function powerOn(again) {
    if (state === 'intro' || state === 'on') return;
    state = 'intro'; introSkip = false;
    wake.hidden = true;
    resetAnims();
    root.classList.add('boot');
    out.innerHTML = '';
    if (RM) {
      root.classList.remove('boot');
      state = 'on';
      enqueue(() => boot(again));
      return;
    }
    pwr.hidden = false;
    await isleep(again ? 200 : 650);
    sfx.powerOn();
    // 1. a point of light
    A(halo, [{ opacity: 0 }, { opacity: 1 }], { duration: 1100, easing: 'ease-out', fill: 'forwards' });
    await A(dot, [
      { opacity: 0, transform: 'scale(.1)' },
      { opacity: 1, transform: 'scale(1.6)', offset: .3 },
      { opacity: .55, transform: 'scale(.8)', offset: .5 },
      { opacity: 1, transform: 'scale(1)' }
    ], { duration: 460, easing: 'ease-out', fill: 'forwards' });
    // 2. the beam sweeps out to both edges
    await A(beam, [{ transform: 'scaleX(0)', opacity: .7 }, { transform: 'scaleX(1)', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' });
    A(beam, [{ opacity: 1 }, { opacity: .7 }, { opacity: 1 }, { opacity: .82 }, { opacity: 1 }], { duration: 360, fill: 'forwards' });
    await isleep(400);
    // 3. the picture opens vertically out of the line, white-hot, then settles
    root.classList.remove('boot');
    A(flash, [{ opacity: 1 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: 1150, easing: 'ease-in', fill: 'forwards' });
    for (const el of [beam, dot, halo]) A(el, [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' });
    await A(crt, [
      { transform: 'scaleY(.004)', filter: 'brightness(3)' },
      { transform: 'scaleY(1)', filter: 'brightness(1)' }
    ], { duration: 560, easing: 'cubic-bezier(.8,0,.2,1)' });
    A(crt, [{ transform: 'none' }, { transform: 'translateY(-4px)' }, { transform: 'translateY(3px)' }, { transform: 'translateY(-1px)' }, { transform: 'none' }], { duration: 260 });
    pwr.hidden = true;
    state = 'on';
    enqueue(() => boot(again));
  }

  async function powerOff() {
    state = 'off-anim';
    input.blur();
    resetAnims();
    sfx.powerOff();
    if (!RM) {
      A(flash, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: 'forwards' });
      await A(crt, [
        { transform: 'scaleY(1)', filter: 'brightness(1)' },
        { transform: 'scaleY(.004)', filter: 'brightness(3)' }
      ], { duration: 300, easing: 'cubic-bezier(.75,0,.9,.4)', fill: 'forwards' });
      root.classList.add('boot');
      pwr.hidden = false;
      A(halo, [{ opacity: .9 }, { opacity: 0 }], { duration: 900, fill: 'forwards' });
      A(dot, [{ opacity: 1 }, { opacity: 1 }], { duration: 300, fill: 'forwards' });
      await A(beam, [{ transform: 'scaleX(1)', opacity: 1 }, { transform: 'scaleX(0)', opacity: .8 }], { duration: 320, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards' });
      await A(dot, [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 1, transform: 'scale(.6)', offset: .4 },
        { opacity: 0, transform: 'scale(0)' }
      ], { duration: 750, easing: 'ease-in', fill: 'forwards' });
      pwr.hidden = true;
    } else {
      root.classList.add('boot');
    }
    out.innerHTML = '';
    document.querySelectorAll('#menu [aria-current]').forEach(b => b.removeAttribute('aria-current'));
    state = 'off';
    setTimeout(() => { if (state === 'off') { wake.hidden = false; wake.focus({ preventScroll: true }); } }, 700);
  }

  /* ---------- input ---------- */
  const hist = [];
  let hi = 0;
  function complete() {
    const v = input.value.trim().toLowerCase();
    const m = Object.keys(ALIAS).filter(n => n.startsWith(v) && !CMDS[ALIAS[n]].hidden).sort();
    if (m.length === 1) { input.value = m[0]; return; }
    if (!m.length) return;
    let p = m[0];
    for (const s of m) while (!s.startsWith(p)) p = p.slice(0, -1);
    if (p.length > v.length) input.value = p;
    enqueue(() => emit(m.map(esc).join('   '), { cls: 'dim', type: false }));
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value;
    input.value = '';
    if (!v.trim()) { if (busy) skip(); return; }
    hist.push(v); hi = hist.length;
    run(v);
  });

  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp') { if (hi > 0) input.value = hist[--hi]; e.preventDefault(); }
    else if (e.key === 'ArrowDown') { if (hi < hist.length) input.value = hist[++hi] || ''; e.preventDefault(); }
    else if (e.key === 'Tab' && input.value.trim()) { e.preventDefault(); complete(); }
    else if (e.key.length === 1 || e.key === 'Backspace') { sfx.key(); act = Math.min(1, act + .1); }
  });

  document.addEventListener('keydown', e => {
    sfx.unlock();
    if (state === 'intro') { if (!['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) skipIntro(); return; }
    if (state === 'off') { if (!['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) { e.preventDefault(); powerOn(true); } return; }
    if (state !== 'on') return;
    if (e.key === 'Escape') { skip(); return; }
    if (e.target !== input && e.target.closest && e.target.closest('input,textarea,select')) return;
    const printable = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
    if (e.target === input) { if (printable && busy) skip(); return; }
    if (printable && e.key !== ' ') { if (busy) skip(); input.focus({ preventScroll: true }); }
  });

  document.addEventListener('pointerdown', () => { sfx.unlock(); if (state === 'intro') skipIntro(); });

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-cmd]');
    if (t) { if (state === 'on') run(t.dataset.cmd, true); return; }
    const c = e.target.closest('[data-copy]');
    if (c) {
      const done = txt => { c.textContent = txt; setTimeout(() => { c.textContent = 'Copy'; }, 1800); };
      try { navigator.clipboard.writeText(c.dataset.copy).then(() => done('Copied'), () => done('Select to copy')); }
      catch (err) { done('Select to copy'); }
    }
  });

  out.addEventListener('click', e => {
    if (e.target.closest('a,button,input,textarea,label,.tx')) return;
    if (busy) { skip(); return; }
    if (FINE && !String(window.getSelection())) input.focus({ preventScroll: true });
  });
  out.addEventListener('wheel', () => { if (busy) follow = false; }, { passive: true });
  out.addEventListener('touchmove', () => { if (busy) follow = false; }, { passive: true });

  wake.addEventListener('click', () => powerOn(true));
  snd.addEventListener('click', () => { sfx.set(!sfx.on); syncSnd(); sfx.ok(); });
  window.addEventListener('hashchange', () => { const k = fromHash(); if (k && state === 'on') run(k); });

  /* ---------- awaken ---------- */
  document.title = `${NAME} // Vox-link`;
  $('#who').textContent = NAME;
  if (LANG) $('#who').lang = LANG;
  $('#ps').innerHTML = PS;
  if (!SITE_KEY) { const b = $('#menu [data-cmd="transmit"]'); if (b) b.remove(); }
  document.querySelectorAll('[data-sigil]').forEach(el => { el.innerHTML = SIGIL; });
  syncSnd();
  clock();
  setInterval(clock, 1000);
  nextThought();
  tick.addEventListener('animationiteration', nextThought);
  if (!RM) requestAnimationFrame(drawWave);
  try {
    console.log('%c+++ Curious, adept? +++%c\nA sealed data-vault lies hidden in this cogitator. Enter "vault" in the terminal to begin.',
      'color:#4dff88;background:#021006;font:bold 15px monospace;padding:2px 6px', 'color:inherit');
  } catch (e) { /* no console */ }
  powerOn(false);
})();
