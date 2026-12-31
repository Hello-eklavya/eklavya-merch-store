const { requireAdmin } = require('../_lib/auth');
const { supabaseRest } = require('../_lib/supabase');

const ORDER_STATUSES = ['new', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'];
const PAYMENT_STATUSES = ['pending', 'paid', 'cod', 'refunded'];

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function cleanStr(val, maxLen = 400) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function matchesQuery(order, q) {
  if (!q) return true;
  const hay = [
    order.order_number,
    order.customer_name,
    order.customer_phone,
    order.customer_email,
    order.city,
    order.state,
    order.pin_code,
    order.courier_name,
    order.tracking_number,
    order.upi_ref,
    order.promo_code,
    ...(order.order_items || []).flatMap((it) => [
      it.product_id,
      it.style_id,
      it.product_name,
      it.style_name,
    ]),
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}

function buildStats(allOrders) {
  const active = allOrders.filter((o) => o.order_status !== 'cancelled');
  return {
    totalOrders: allOrders.length,
    pendingToPack: allOrders.filter((o) => o.order_status === 'new' || o.order_status === 'confirmed').length,
    packed: allOrders.filter((o) => o.order_status === 'packed').length,
    shipped: allOrders.filter((o) => o.order_status === 'shipped').length,
    delivered: allOrders.filter((o) => o.order_status === 'delivered').length,
    cancelled: allOrders.filter((o) => o.order_status === 'cancelled').length,
    revenue: active.reduce((sum, o) => sum + (Number(o.total_inr) || 0), 0),
    paidRevenue: active
      .filter((o) => o.payment_status === 'paid')
      .reduce((sum, o) => sum + (Number(o.total_inr) || 0), 0),
    discounts: active.reduce((sum, o) => sum + (Number(o.discount_inr) || 0), 0),
  };
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  if (req.method === 'GET') {
    try {
      const allOrders = await supabaseRest(
        'orders?select=*,order_items(*)&order=created_at.desc&limit=500',
      );
      const statusFilter = cleanStr(req.query && req.query.status, 30).toLowerCase();
      const paymentFilter = cleanStr(req.query && req.query.payment, 30).toLowerCase();
      const q = cleanStr(req.query && req.query.q, 120).toLowerCase();

      const filtered = (Array.isArray(allOrders) ? allOrders : []).filter((order) => {
        if (statusFilter && statusFilter !== 'all' && order.order_status !== statusFilter) return false;
        if (paymentFilter && paymentFilter !== 'all' && order.payment_status !== paymentFilter) return false;
        return matchesQuery(order, q);
      });

      return res.status(200).json({
        ok: true,
        adminEmail: admin.email,
        stats: buildStats(Array.isArray(allOrders) ? allOrders : []),
        orders: filtered,
      });
    } catch (err) {
      console.error('GET /api/admin/orders error:', err);
      return res.status(err.status || 500).json({ error: err.message || 'Failed to load orders.' });
    }
  }

  if (req.method === 'PATCH') {
    const body = parseBody(req);
    const id = cleanStr(body.id, 60);
    if (!/^[0-9a-f-]{36}$/i.test(id)) {
      return res.status(400).json({ error: 'Invalid order ID.' });
    }

    const patch = {};
    if (body.order_status !== undefined) {
      const s = cleanStr(body.order_status, 30).toLowerCase();
      if (!ORDER_STATUSES.includes(s)) {
        return res.status(400).json({ error: 'Invalid order status.' });
      }
      patch.order_status = s;
      if (s === 'shipped') {
        const existing = await supabaseRest(`orders?id=eq.${id}&select=shipped_at`);
        if (Array.isArray(existing) && existing[0] && !existing[0].shipped_at) {
          patch.shipped_at = new Date().toISOString();
        }
      }
    }

    if (body.payment_status !== undefined) {
      const p = cleanStr(body.payment_status, 30).toLowerCase();
      if (!PAYMENT_STATUSES.includes(p)) {
        return res.status(400).json({ error: 'Invalid payment status.' });
      }
      patch.payment_status = p;
    }

    if (body.courier_name !== undefined) patch.courier_name = cleanStr(body.courier_name, 100);
    if (body.tracking_number !== undefined) patch.tracking_number = cleanStr(body.tracking_number, 100);
    if (body.internal_notes !== undefined) patch.internal_notes = cleanStr(body.internal_notes, 1000);

    if (Object.keys(patch).length === 0) {
      return res.status(400).json({ error: 'No fields to update.' });
    }

    try {
      const updated = await supabaseRest(`orders?id=eq.${id}&select=*,order_items(*)`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: patch,
      });
      if (!Array.isArray(updated) || updated.length === 0) {
        return res.status(404).json({ error: 'Order not found.' });
      }
      return res.status(200).json({ ok: true, order: updated[0] });
    } catch (err) {
      console.error('PATCH /api/admin/orders error:', err);
      return res.status(err.status || 500).json({ error: err.message || 'Failed to update order.' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
