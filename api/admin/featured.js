const { requireAdmin } = require('../_lib/auth');
const { supabaseRest } = require('../_lib/supabase');

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  return req.body;
}
function cleanStr(v, max = 500) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    if (req.method === 'GET') {
      const rows = await supabaseRest('featured_media?order=section.asc,sort_order.asc,created_at.desc&limit=100');
      return res.status(200).json({ ok: true, featured: Array.isArray(rows) ? rows : [] });
    }

    if (req.method === 'POST') {
      const b = parseBody(req);
      const section = ['influencer', 'customer', 'artist'].includes(b.section) ? b.section : 'influencer';
      const mediaType = b.media_type === 'video' ? 'video' : 'image';
      const mediaUrl = cleanStr(b.media_url, 1000);
      if (!mediaUrl) return res.status(400).json({ error: 'Photo or video URL is required.' });
      const created = await supabaseRest('featured_media', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: {
          section,
          media_type: mediaType,
          media_url: mediaUrl,
          caption: cleanStr(b.caption, 240),
          creator_name: cleanStr(b.creator_name, 80),
          creator_handle: cleanStr(b.creator_handle, 80).replace(/^@/, ''),
          product_id: cleanStr(b.product_id, 80),
          featured: b.featured !== false,
          sort_order: Math.round(Number(b.sort_order) || 0),
        },
      });
      return res.status(201).json({ ok: true, item: created[0] });
    }

    if (req.method === 'PATCH') {
      const b = parseBody(req);
      const id = cleanStr(b.id, 60);
      if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: 'Invalid ID.' });
      const patch = {};
      if (b.section && ['influencer', 'customer', 'artist'].includes(b.section)) patch.section = b.section;
      if (b.caption !== undefined) patch.caption = cleanStr(b.caption, 240);
      if (b.creator_name !== undefined) patch.creator_name = cleanStr(b.creator_name, 80);
      if (b.creator_handle !== undefined) patch.creator_handle = cleanStr(b.creator_handle, 80).replace(/^@/, '');
      if (b.product_id !== undefined) patch.product_id = cleanStr(b.product_id, 80);
      if (b.featured !== undefined) patch.featured = Boolean(b.featured);
      if (b.sort_order !== undefined) patch.sort_order = Math.round(Number(b.sort_order) || 0);
      const updated = await supabaseRest(`featured_media?id=eq.${id}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: patch,
      });
      return res.status(200).json({ ok: true, item: updated[0] });
    }

    if (req.method === 'DELETE') {
      const id = cleanStr((req.query && req.query.id) || parseBody(req).id, 60);
      if (!/^[0-9a-f-]{36}$/i.test(id)) return res.status(400).json({ error: 'Invalid ID.' });
      await supabaseRest(`featured_media?id=eq.${id}`, { method: 'DELETE' });
      return res.status(200).json({ ok: true, deleted: id });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('/api/admin/featured error:', err);
    return res.status(err.status || 500).json({ error: err.message || 'Featured media request failed.' });
  }
};
