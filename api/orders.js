const { PRODUCT_MAP, DEFAULT_COUPONS, findStyle, computeTotals } = require('./_lib/catalog');
const { getSupabaseConfig, supabaseRest } = require('./_lib/supabase');

function cleanStr(val, maxLen = 200) {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function normalizePhone(val) {
  const digits = String(val || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return digits;
}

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

async function lookupCouponPercent(code) {
  const normalized = cleanStr(code, 40).toUpperCase();
  if (!normalized) return { code: '', percent: 0 };

  try {
    const rows = await supabaseRest(
      `coupons?code=eq.${encodeURIComponent(normalized)}&active=eq.true&select=code,discount_percent`,
    );
    if (Array.isArray(rows) && rows.length > 0) {
      return { code: rows[0].code, percent: Number(rows[0].discount_percent) || 0 };
    }
    return { code: '', percent: 0 };
  } catch (err) {
    // Fallback to built-in codes only if coupons table isn't seeded yet
    console.warn('coupons lookup fallback:', err.message);
    if (Object.prototype.hasOwnProperty.call(DEFAULT_COUPONS, normalized)) {
      return { code: normalized, percent: DEFAULT_COUPONS[normalized] };
    }
    return { code: '', percent: 0 };
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { configured } = getSupabaseConfig();
  if (!configured) {
    return res.status(503).json({
      error: 'Order database is not connected yet. Please configure Supabase environment variables in Vercel.',
    });
  }

  const body = parseBody(req);
  const customerName = cleanStr(body.customerName, 120);
  const customerPhone = normalizePhone(body.customerPhone);
  const customerEmail = cleanStr(body.customerEmail, 160).toLowerCase();
  const cohort = cleanStr(body.cohort, 80);

  const addressLine1 = cleanStr(body.addressLine1, 240);
  const landmark = cleanStr(body.landmark, 160);
  const city = cleanStr(body.city, 80);
  const state = cleanStr(body.state, 80);
  const pinCode = String(body.pinCode || '').replace(/\D/g, '');

  const paymentMethod = cleanStr(body.paymentMethod, 60) || 'UPI';
  const upiRef = cleanStr(body.upiRef, 80);
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (customerName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name.' });
  }
  if (!/^[6-9]\d{9}$/.test(customerPhone)) {
    return res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (addressLine1.length < 5) {
    return res.status(400).json({ error: 'Please enter your full house/hostel/street address.' });
  }
  if (city.length < 2 || state.length < 2) {
    return res.status(400).json({ error: 'Please enter both city and state.' });
  }
  if (!/^[1-9]\d{5}$/.test(pinCode)) {
    return res.status(400).json({ error: 'Please enter a valid 6-digit PIN code.' });
  }
  if (rawItems.length === 0 || rawItems.length > 30) {
    return res.status(400).json({ error: 'Your order must include between 1 and 30 items.' });
  }

  // Load live catalog + shipping settings from Supabase (fallback to built-in catalog)
  let productMap = PRODUCT_MAP;
  let freeShipThreshold = 999;
  let flatShipFee = 79;
  try {
    const [liveProds, settingsRows] = await Promise.all([
      supabaseRest('products?active=eq.true').catch(() => null),
      supabaseRest('site_settings?id=eq.main&limit=1').catch(() => null),
    ]);
    if (Array.isArray(liveProds) && liveProds.length) {
      productMap = new Map(liveProds.map((r) => [r.id, {
        id: r.id, name: r.name, price: Number(r.price) || 0, mrp: Number(r.mrp) || 0,
        sizes: Array.isArray(r.sizes) ? r.sizes : [], styles: Array.isArray(r.styles) ? r.styles : [],
      }]));
    }
    if (Array.isArray(settingsRows) && settingsRows[0]) {
      freeShipThreshold = Number(settingsRows[0].free_shipping_threshold ?? 999);
      flatShipFee = Number(settingsRows[0].flat_shipping_fee ?? 79);
    }
  } catch (err) {
    console.warn('live catalog fallback:', err.message);
  }

  // Build authoritative line items from server catalog (never trust client price/name/img)
  const verifiedItems = [];
  for (const raw of rawItems) {
    const product = productMap.get(cleanStr(raw.prodId, 60));
    const style = findStyle(product, cleanStr(raw.styleId, 60));
    const qty = Number(raw.qty);
    if (!product || !style || !Number.isInteger(qty) || qty < 1 || qty > 50) {
      return res.status(400).json({ error: 'One or more items in your bag are invalid. Please refresh and try again.' });
    }
    const size = cleanStr(raw.size, 50);
    const validSize = product.sizes.includes(size) ? size : product.sizes[0];
    verifiedItems.push({
      product_id: product.id,
      style_id: style.id,
      product_name: product.name,
      style_name: style.name,
      image_url: style.img,
      size: validSize,
      qty,
      mrp_inr: product.mrp,
      unit_price_inr: product.price,
      line_total_inr: product.price * qty,
    });
  }

  const coupon = await lookupCouponPercent(body.promoCode);
  const subtotal = verifiedItems.reduce((s, i) => s + i.unit_price_inr * i.qty, 0);
  const discount = Math.round(subtotal * (Math.max(0, Math.min(100, coupon.percent)) / 100));
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount === 0 ? 0 : (afterDiscount >= freeShipThreshold ? 0 : flatShipFee);
  const totals = { subtotal, discount, shipping, total: afterDiscount + shipping, discountPercent: coupon.percent };
  const isCOD = /cod|cash on delivery/i.test(paymentMethod);
  const paymentStatus = isCOD ? 'cod' : 'pending';

  try {
    const createdOrders = await supabaseRest('orders', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: {
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail,
        cohort,
        address_line1: addressLine1,
        landmark,
        city,
        state,
        pin_code: pinCode,
        payment_method: paymentMethod,
        upi_ref: isCOD ? '' : upiRef,
        payment_status: paymentStatus,
        order_status: 'new',
        promo_code: coupon.code,
        subtotal_inr: totals.subtotal,
        discount_inr: totals.discount,
        shipping_inr: totals.shipping,
        total_inr: totals.total,
      },
    });

    const order = createdOrders[0];
    await supabaseRest('order_items', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: verifiedItems.map((item) => ({
        ...item,
        order_id: order.id,
      })),
    });

    return res.status(201).json({
      ok: true,
      orderNumber: order.order_number,
      orderStatus: order.order_status,
      paymentStatus: order.payment_status,
      subtotal: totals.subtotal,
      discount: totals.discount,
      promoCode: coupon.code,
      shipping: totals.shipping,
      total: totals.total,
    });
  } catch (err) {
    console.error('POST /api/orders error:', err);
    return res.status(err.status || 500).json({
      error: 'Could not save your order right now. Please try again in a moment.',
    });
  }
};
