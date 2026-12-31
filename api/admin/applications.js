const { requireAdmin } = require('../_lib/auth');
const { supabaseRest } = require('../_lib/supabase');

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return req.body;
}

function cleanStr(v, max = 500) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

const VALID_STATUS = ['new', 'reviewing', 'accepted', 'archived'];

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    if (req.method === 'GET') {
      const rows = await supabaseRest('artist_applications?order=created_at.desc&limit=200');
      return res.status(200).json({ ok: true, applications: Array.isArray(rows) ? rows : [] });
    }

    if (req.method === 'PATCH') {
      const b = parseBody(req);
      const id = cleanStr(b.id, 60);
      if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: 'Invalid ID.' });
      const patch = {};
      if (b.status && VALID_STATUS.includes(b.status)) patch.status = b.status;
      if (b.internal_notes !== undefined) patch.internal_notes = cleanStr(b.internal_notes, 800);
      const updated = await supabaseRest(`artist_applications?id=eq.${id}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: patch,
      });
      return res.status(200).json({ ok: true, application: updated[0] });
    }

    if (req.method === 'DELETE') {
      const id = cleanStr((req.query && req.query.id) || parseBody(req).id, 60);
      if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: 'Invalid ID.' });
      await supabaseRest(`artist_applications?id=eq.${id}`, { method: 'DELETE' });
      return res.status(200).json({ ok: true, deleted: id });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('/api/admin/applications error:', err);
    return res.status(err.status || 500).json({ error: err.message || 'Applications request failed.' });
  }
};
