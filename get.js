// GET /api/get?id=k3Fz9xA   ->  {"c":"<encoded details>"}
const { cmd } = require('./_redis');

module.exports = async (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  const id = String((req.query && req.query.id) || '');
  if (!/^[A-Za-z0-9]{4,12}$/.test(id)) return res.status(400).json({ error: 'bad_id' });
  try {
    const c = await cmd(['GET', 'wish:' + id]);
    if (!c) return res.status(404).json({ error: 'not_found' });
    return res.status(200).json({ c });
  } catch (e) {
    return res.status(503).json({ error: String(e.message || e) });
  }
};
