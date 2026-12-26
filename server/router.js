import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const memory = new Map();
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');
const sign = (value, secret) => createHmac('sha256', secret).update(value).digest('base64url');

export function makeToken(payload, secret) {
  const body = encode(payload);
  return `${body}.${sign(body, secret)}`;
}

export function readToken(token, secret, purpose, now = Date.now()) {
  try {
    if (typeof token !== 'string' || token.length > 2048) return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const expected = Buffer.from(sign(parts[0], secret));
    const received = Buffer.from(parts[1]);
    if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
    const payload = JSON.parse(Buffer.from(parts[0], 'base64url').toString());
    return payload.purpose === purpose && Number.isFinite(payload.exp) && payload.exp > now ? payload : null;
  } catch { return null; }
}

async function redis(command) {
  const response = await fetch(process.env.UPSTASH_REDIS_REST_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.UPSTASH_REDIS_REST_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command), signal: AbortSignal.timeout(8000)
  });
  const data = await response.json();
  if (!response.ok || data.error) throw new Error('Storage unavailable');
  return data.result;
}

async function increment(key, seconds, local) {
  if (!local) {
    return Number(await redis(['EVAL', "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],ARGV[1]) end; return n", '1', key, String(seconds)]));
  }
  const now = Date.now();
  let item = memory.get(key);
  if (!item || item.until <= now) { item = { count: 0, until: now + seconds * 1000 }; memory.set(key, item); }
  if (memory.size > 10000) for (const [k, v] of memory) if (v.until <= now) memory.delete(k);
  return ++item.count;
}

async function consume(nonce, local) {
  if (!local) return (await redis(['SET', `am:used:${nonce}`, '1', 'NX', 'EX', '900'])) === 'OK';
  const key = `used:${nonce}`;
  const old = memory.get(key);
  if (old && old.until > Date.now()) return false;
  memory.set(key, { count: 1, until: Date.now() + 900000 });
  return true;
}

async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 4096) throw new Error('Body too large');
  }
  return JSON.parse(raw || '{}');
}

export async function dispatch(req, res, { development = false } = {}) {
  const send = (status, data) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(JSON.stringify(data));
  };
  const local = development && ['127.0.0.1', 'localhost', '[::1]'].includes((req.headers.host || '').replace(/:\d+$/, ''));
  const configured = Boolean(process.env.APP_URL && process.env.MAGIC_LINK_SECRET?.length >= 32 && process.env.RESEND_API_KEY && process.env.EMAIL_FROM && process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
  const secret = local && !configured ? 'local-development-only-do-not-deploy' : process.env.MAGIC_LINK_SECRET;
  let origin;
  try { origin = local && !configured ? `http://${req.headers.host}` : new URL(process.env.APP_URL).origin; }
  catch { return send(503, { error: 'Portal belum dikonfigurasi.' }); }
  if ((!local && !configured) || (!local && !origin.startsWith('https://'))) return send(503, { error: 'Portal belum dikonfigurasi.' });
  const path = (req.url || '').split('?')[0].replace(/\/$/, '');
  if (req.method === 'POST' && req.headers.origin !== origin) return send(403, { error: 'Origin tidak diizinkan.' });
  const cookie = (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith('am_session='))?.slice(11);
  const session = readToken(cookie, secret, 'session');
  const sessionInfo = value => ({
    email: value?.email || null,
    reference: value?.reference || null,
    expiresAt: value?.exp || null
  });
  const setSession = (value, age) => res.setHeader('Set-Cookie', `am_session=${value}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${age}${origin.startsWith('https://') ? '; Secure' : ''}`);
  try {
    if (path === '/api/session' && req.method === 'GET') return send(200, { ...sessionInfo(session), demo: local && !configured });
    if (path === '/api/logout' && req.method === 'POST') { setSession('', 0); return send(200, { ok: true }); }
    if (path === '/api/request' && req.method === 'POST') {
      const input = await body(req);
      const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return send(400, { error: 'Masukkan alamat email yang valid.' });
      const hash = value => sign(value, secret).slice(0, 32);
      const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
      if (await increment(`am:ip:${hash(ip)}`, 600, local) > 15 || await increment(`am:email:${hash(email)}`, 600, local) > 3) return send(429, { error: 'Terlalu banyak permintaan. Coba lagi dalam 10 menit.' });
      const token = makeToken({ purpose: 'login', email, nonce: randomBytes(20).toString('hex'), exp: Date.now() + 900000 }, secret);
      const link = `${origin}/#login=${encodeURIComponent(token)}`;
      if (local && !configured) return send(200, { ok: true, demoLink: link });
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [email], subject: 'Tautan masuk Azkiw Prem', text: `Buka tautan ini untuk masuk ke portal Azkiw Prem. Tautan berlaku 15 menit.\n\n${link}\n\nAbaikan email ini jika kamu tidak memintanya.` }),
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) return send(502, { error: 'Email belum berhasil dikirim. Coba lagi nanti.' });
      return send(200, { ok: true });
    }
    if (path === '/api/verify' && req.method === 'POST') {
      const input = await body(req);
      const token = readToken(input.token, secret, 'login');
      if (!token?.nonce || !token.email || !(await consume(token.nonce, local))) return send(400, { error: 'Tautan sudah digunakan atau kedaluwarsa.' });
      const details = { purpose: 'session', email: token.email, reference: randomBytes(8).toString('hex').toUpperCase(), exp: Date.now() + 604800000 };
      const value = makeToken(details, secret);
      setSession(value, 604800);
      return send(200, sessionInfo(details));
    }
    return send(404, { error: 'Tidak ditemukan.' });
  } catch { return send(503, { error: 'Layanan sementara tidak tersedia. Coba lagi nanti.' }); }
}
