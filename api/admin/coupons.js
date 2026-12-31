const { requireAdmin } = require('../_lib/auth');
const { supabaseRest } = require('../_lib/supabase');

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  return req.body;
}
function cleanStr(v, max = 200) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    if (req.method === 'GET') {
      const rows = await supabaseRest('coupons?order=created_at.desc');
      return res.status(200).json({ ok: true, coupons: Array.isArray(rows) ? rows : [] });
    }

    if (req.method === 'POST') {
      const b = parseBody(req);
      const code = cleanStr(b.code, 32).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      const pct = Math.round(Number(b.discount_percent) || 0);
      if (!code || pct < 1 || pct > 90) return res.status(400).json({ error: 'Enter a valid code and discount (1–90%).' });
      const created = await supabaseRest('coupons', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: { code, discount_percent: pct, active: b.active !== false, notes: cleanStr(b.notes, 200) },
      });
      return res.status(201).json({ ok: true, coupon: created[0] });
    }

    if (req.method === 'PATCH') {
      const b = parseBody(req);
      const code = cleanStr(b.code, 32).toUpperCase();
      if (!code) return res.status(400).json({ error: 'Coupon code required.' });
      const patch = {};
      if (b.discount_percent !== undefined) {
        const pct = Math.round(Number(b.discount_percent) || 0);
        if (pct < 1 || pct > 90) return res.status(400).json({ error: 'Discount must be 1–90%.' });
        patch.discount_percent = pct;
      }
      if (b.active !== undefined) patch.active = Boolean(b.active);
      if (b.notes !== undefined) patch.notes = cleanStr(b.notes, 200);
      const updated = await supabaseRest(`coupons?code=eq.${encodeURIComponent(code)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: patch,
      });
      return res.status(200).json({ ok: true, coupon: updated[0] });
    }

    if (req.method === 'DELETE') {
      const code = cleanStr((req.query && req.query.code) || parseBody(req).code, 32).toUpperCase();
      if (!code) return res.status(400).json({ error: 'Coupon code required.' });
      await supabaseRest(`coupons?code=eq.${encodeURIComponent(code)}`, { method: 'DELETE' });
      return res.status(200).json({ ok: true, deleted: code });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('/api/admin/coupons error:', err);
    return res.status(err.status || 500).json({ error: err.message || 'Coupon request failed.' });
  }
};
