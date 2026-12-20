// Tiny helper for Upstash Redis (the free "Upstash Redis" you connect from the Vercel dashboard).
// It accepts either set of environment variable names Vercel may create.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function cmd(args) {
  if (!URL_ || !TOKEN) throw new Error('storage_not_configured');
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
  });
  if (!r.ok) throw new Error('storage_error');
  return (await r.json()).result;
}
module.exports = { cmd };
