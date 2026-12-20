// POST /api/save   body: {"c":"<encoded details>"}   ->  {"id":"k3Fz9xA"}
const crypto = require('crypto');
const { cmd } = require('./_redis');

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'; // no look-alike letters
const KEEP_SECONDS = 400 * 24 * 3600; // how long a link works (about 13 months)
const MAX_LEN = 8000;                 // longest allowed payload
const PER_HOUR = 30;                  // links one visitor may create per hour

function newId() {
  const b = crypto.randomBytes(7);
  let s = '';
  for (let i = 0; i < 7; i++) s += ALPHABET[b[i] % ALPHABET.length];
  return s;
}

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  try {
    let body = req.body;
    if (typeof body === 'string') body = JSON.parse(body || '{}');
    const c = body && body.c;
    if (typeof c !== 'string' || c.length < 2 || c.length > MAX_LEN || !/^[A-Za-z0-9_-]+$/.test(c)) {
      return res.status(400).json({ error: 'bad_payload' });
    }
    // simple rate limit per visitor
    const ip = String(req.headers['x-forwarded-for'] || 'x').split(',')[0].trim();
    const rk = 'rl:' + ip;
    const n = await cmd(['INCR', rk]);
    if (n === 1) await cmd(['EXPIRE', rk, 3600]);
    if (n > PER_HOUR) return res.status(429).json({ error: 'too_many' });

    for (let i = 0; i < 6; i++) {
      const id = newId();
      const ok = await cmd(['SET', 'wish:' + id, c, 'NX', 'EX', KEEP_SECONDS]);
      if (ok === 'OK') return res.status(200).json({ id });
    }
    return res.status(500).json({ error: 'no_id' });
  } catch (e) {
    return res.status(503).json({ error: String(e.message || e) });
  }
};
