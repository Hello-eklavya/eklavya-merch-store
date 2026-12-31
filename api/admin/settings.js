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
      const rows = await supabaseRest('site_settings?id=eq.main&limit=1');
      return res.status(200).json({ ok: true, settings: (Array.isArray(rows) && rows[0]) || null });
    }

    if (req.method === 'PATCH') {
      const b = parseBody(req);
      const patch = { updated_at: new Date().toISOString() };
      if (b.brand_name !== undefined) patch.brand_name = cleanStr(b.brand_name, 80);
      if (b.instagram_handle !== undefined) patch.instagram_handle = cleanStr(b.instagram_handle, 60).replace(/^@/, '');
      if (b.manifesto_quote !== undefined) patch.manifesto_quote = cleanStr(b.manifesto_quote, 400);
      if (b.free_shipping_threshold !== undefined) patch.free_shipping_threshold = Math.max(0, Math.round(Number(b.free_shipping_threshold) || 0));
      if (b.flat_shipping_fee !== undefined) patch.flat_shipping_fee = Math.max(0, Math.round(Number(b.flat_shipping_fee) || 0));
      if (Array.isArray(b.hero_slides)) patch.hero_slides = b.hero_slides;
      const updated = await supabaseRest('site_settings?id=eq.main', {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: patch,
      });
      return res.status(200).json({ ok: true, settings: updated[0] });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('/api/admin/settings error:', err);
    return res.status(err.status || 500).json({ error: err.message || 'Settings update failed.' });
  }
};
