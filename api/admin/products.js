const { requireAdmin } = require('../_lib/auth');
const { supabaseRest } = require('../_lib/supabase');

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  return req.body;
}
function cleanStr(v, max = 300) { return typeof v === 'string' ? v.trim().slice(0, max) : ''; }
function slugify(s) { return cleanStr(s, 60).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  try {
    if (req.method === 'GET') {
      const rows = await supabaseRest('products?order=sort_order.asc,name.asc');
      return res.status(200).json({ ok: true, products: Array.isArray(rows) ? rows : [] });
    }

    if (req.method === 'POST') {
      const b = parseBody(req);
      const id = slugify(b.id || b.name);
      const name = cleanStr(b.name, 140);
      if (!id || !name) return res.status(400).json({ error: 'Product name is required.' });
      const price = Math.max(0, Math.round(Number(b.price) || 0));
      const mrp = Math.max(price, Math.round(Number(b.mrp) || price));
      const payload = {
        id,
        name,
        category: ['apparel', 'accessories', 'stationery'].includes(b.category) ? b.category : 'apparel',
        category_label: cleanStr(b.category_label, 120),
        price,
        mrp,
        sizes: Array.isArray(b.sizes) ? b.sizes : cleanStr(String(b.sizes || ''), 300).split(',').map(s => s.trim()).filter(Boolean),
        description: cleanStr(b.description, 800),
        contain_fit: Boolean(b.contain_fit),
        styles: Array.isArray(b.styles) ? b.styles : [],
        active: b.active !== false,
        sort_order: Math.round(Number(b.sort_order) || 99),
        updated_at: new Date().toISOString(),
      };
      const created = await supabaseRest('products', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: payload,
      });
      return res.status(201).json({ ok: true, product: created[0] });
    }

    if (req.method === 'PATCH') {
      const b = parseBody(req);
      const id = cleanStr(b.id, 80);
      if (!id) return res.status(400).json({ error: 'Product ID required.' });
      const patch = { updated_at: new Date().toISOString() };
      if (b.name !== undefined) patch.name = cleanStr(b.name, 140);
      if (b.category !== undefined && ['apparel', 'accessories', 'stationery'].includes(b.category)) patch.category = b.category;
      if (b.category_label !== undefined) patch.category_label = cleanStr(b.category_label, 120);
      if (b.price !== undefined) patch.price = Math.max(0, Math.round(Number(b.price) || 0));
      if (b.mrp !== undefined) patch.mrp = Math.max(0, Math.round(Number(b.mrp) || 0));
      if (b.description !== undefined) patch.description = cleanStr(b.description, 800);
      if (b.sizes !== undefined) patch.sizes = Array.isArray(b.sizes) ? b.sizes : String(b.sizes).split(',').map(s => s.trim()).filter(Boolean);
      if (b.styles !== undefined && Array.isArray(b.styles)) patch.styles = b.styles;
      if (b.contain_fit !== undefined) patch.contain_fit = Boolean(b.contain_fit);
      if (b.active !== undefined) patch.active = Boolean(b.active);
      if (b.sort_order !== undefined) patch.sort_order = Math.round(Number(b.sort_order) || 0);
      const updated = await supabaseRest(`products?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: patch,
      });
      if (!Array.isArray(updated) || !updated.length) return res.status(404).json({ error: 'Product not found.' });
      return res.status(200).json({ ok: true, product: updated[0] });
    }

    if (req.method === 'DELETE') {
      const id = cleanStr((req.query && req.query.id) || parseBody(req).id, 80);
      if (!id) return res.status(400).json({ error: 'Product ID required.' });
      await supabaseRest(`products?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
      return res.status(200).json({ ok: true, deleted: id });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('/api/admin/products error:', err);
    return res.status(err.status || 500).json({ error: err.message || 'Product request failed.' });
  }
};
