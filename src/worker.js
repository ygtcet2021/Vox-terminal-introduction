/* Vox relay: receives messages from the terminal's `transmit` command and emails them to the operator.
   Every other request is served straight from the static files, and never reaches this code.

   Defences, in the order a request meets them:
   1. Only POST, only from this site's own pages (Origin check), only JSON.
   2. Rate limit: a few messages per minute per visitor.
   3. Size limits and strict field checks (no line breaks in name or email, a real-looking address).
   4. A hidden "honeypot" field that people never see but naive bots fill in.
   5. Cloudflare Turnstile, verified here on the server with the secret key.
   6. The email binding itself can only deliver to the two verified addresses in wrangler.jsonc. */
import { EmailMessage } from 'cloudflare:email';

// The one public address. The old workers.dev address and www. redirect here.
const HOME = 'hakancetinkaya.dev';
const SENDER = 'vox@hakancetinkaya.dev';
const SENDER_NAME = 'Vox-Link Terminal';
const RECIPIENTS = ['ygtcet2021@gmail.com', 'ygtcet03@pm.me'];
const MAX = { body: 8192, name: 80, email: 254, message: 2000 };
// Cloudflare's published always-pass test secret. Only ever set in a local .dev.vars file.
const TEST_SECRET = '1x0000000000000000000000000000000AA';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === `www.${HOME}` || url.hostname.endsWith('.workers.dev')) {
      return Response.redirect(`https://${HOME}${url.pathname}${url.search}`, 301);
    }
    if (url.pathname === '/api/transmit') {
      try {
        return await transmit(request, env, url);
      } catch (err) {
        console.error('transmit failed:', err && err.name, err && err.message);
        return reply(500, 'internal');
      }
    }
    return env.ASSETS.fetch(request);
  }
};

function reply(status, error, extra = {}) {
  return new Response(JSON.stringify(error ? { ok: false, error } : { ok: true }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
      'Cross-Origin-Resource-Policy': 'same-origin',
      'Referrer-Policy': 'no-referrer',
      ...extra
    }
  });
}

async function transmit(request, env, url) {
  if (request.method !== 'POST') return reply(405, 'method', { Allow: 'POST' });
  // Browsers always send Origin with a POST. Anything else is another site, or a script pretending.
  if (request.headers.get('Origin') !== url.origin) return reply(403, 'origin');
  if (!/^application\/json\b/i.test(request.headers.get('Content-Type') || '')) return reply(415, 'type');

  const ip = request.headers.get('CF-Connecting-IP') || '';
  if (env.LIMITER) {
    const { success } = await env.LIMITER.limit({ key: ip || 'unknown' });
    if (!success) return reply(429, 'rate');
  }

  const raw = await request.text();
  if (raw.length > MAX.body) return reply(413, 'size');
  let data;
  try { data = JSON.parse(raw); } catch (e) { return reply(400, 'json'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(400, 'json');

  // Honeypot: pretend it worked, so the bot learns nothing.
  if (data.website) return reply(200);

  const name = line(data.name, MAX.name);
  const email = line(data.email, MAX.email);
  const message = text(data.message, MAX.message);
  if (!name || !message || !isEmail(email)) return reply(422, 'invalid');

  if (!env.TURNSTILE_SECRET) return reply(503, 'unconfigured');
  if (!(await human(data.token, ip, url.hostname, env))) return reply(403, 'challenge');

  const subject = `Vox transmission from ${name}`;
  const body = `${message}\n\n-- \nFrom: ${name} <${email}>\nSent from the vox-link terminal at ${url.host}\n`;
  const results = await Promise.allSettled(RECIPIENTS.map(to =>
    env.MAIL.send(new EmailMessage(SENDER, to, mime({ to, replyName: name, replyEmail: email, subject, body })))));
  const failed = results.filter(r => r.status === 'rejected');
  failed.forEach(r => console.error('send failed:', r.reason && r.reason.message));
  if (failed.length === results.length) return reply(502, 'relay');
  return reply(200);
}

/* ---------- field checks ---------- */
// One line of text: no control characters at all, so nothing can break out into a new email header.
function line(v, max) {
  if (typeof v !== 'string') return '';
  const s = v.normalize('NFC').trim();
  return s.length <= max && !/[\u0000-\u001f\u007f\u2028\u2029]/.test(s) ? s : '';
}
// Message body: line breaks and tabs allowed, other control characters removed.
function text(v, max) {
  if (typeof v !== 'string') return '';
  const s = v.normalize('NFC').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim();
  return s.length <= max ? s : '';
}
const isEmail = s => !!s && /^[^\s@<>()[\]",;:\\]+@[^\s@<>()[\]",;:\\]+\.[^\s@<>()[\]",;:\\]{2,}$/.test(s);

/* ---------- Turnstile: ask Cloudflare whether the token came from a real visitor on this site ---------- */
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
async function human(token, ip, hostname, env) {
  if (typeof token !== 'string' || !token || token.length > 2048) return false;
  const secret = env.TURNSTILE_SECRET;
  const form = new FormData();
  form.append('secret', secret);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  // TURNSTILE_VERIFY_URL exists only for local tests (in .dev.vars); production always uses Cloudflare's.
  const r = await fetch(env.TURNSTILE_VERIFY_URL || SITEVERIFY, { method: 'POST', body: form });
  if (!r.ok) return false;
  const out = await r.json();
  if (!out.success) return false;
  if (secret === TEST_SECRET) return true; // test tokens report a placeholder hostname
  return out.hostname === hostname && out.action === 'transmit';
}

/* ---------- a plain-text email, built by hand ---------- */
const utf8 = s => new TextEncoder().encode(s);
const b64 = bytes => { let bin = ''; for (const b of bytes) bin += String.fromCharCode(b); return btoa(bin); };
// RFC 2047 "encoded words", so names like Çetinkaya survive email headers. Each word stays under 75 characters.
function words(s) {
  if (/^[\x20-\x7e]*$/.test(s)) return s;
  const out = [];
  let chunk = '';
  for (const ch of s) {
    if (utf8(chunk + ch).length > 45) { out.push(chunk); chunk = ''; }
    chunk += ch;
  }
  if (chunk) out.push(chunk);
  return out.map(c => `=?UTF-8?B?${b64(utf8(c))}?=`).join('\r\n ');
}
const address = (name, email) => /^[\x20-\x7e]*$/.test(name)
  ? `"${name.replace(/["\\]/g, '\\$&')}" <${email}>`
  : `${words(name)} <${email}>`;

function mime({ to, replyName, replyEmail, subject, body }) {
  const domain = SENDER.split('@')[1];
  return [
    `From: ${address(SENDER_NAME, SENDER)}`,
    `To: <${to}>`,
    `Reply-To: ${address(replyName, replyEmail)}`,
    `Subject: ${words(subject)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(utf8(body)).replace(/.{76}/g, '$&\r\n'),
    ''
  ].join('\r\n');
}
