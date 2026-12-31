const { CATALOG, DEFAULT_COUPONS, FREE_SHIPPING_THRESHOLD, FLAT_SHIPPING_FEE } = require('./_lib/catalog');
const { getSupabaseConfig, supabaseRest } = require('./_lib/supabase');

function mapProduct(r) {
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    categoryLabel: r.category_label || '',
    price: Number(r.price) || 0,
    mrp: Number(r.mrp) || 0,
    sizes: Array.isArray(r.sizes) ? r.sizes : [],
    desc: r.description || '',
    contain: Boolean(r.contain_fit),
    styles: Array.isArray(r.styles) ? r.styles : [],
  };
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  res.setHeader('Cache-Control', 'no-store');

  const fallback = {
    source: 'fallback',
    products: CATALOG,
    coupons: DEFAULT_COUPONS,
    settings: {
      brand_name: 'GSP ARCHIVE',
      instagram_handle: 'gsp.eklavya',
      free_shipping_threshold: FREE_SHIPPING_THRESHOLD,
      flat_shipping_fee: FLAT_SHIPPING_FEE,
      manifesto_quote: 'The mind is a sovereign republic — quietly, dangerously well-read.',
      hero_slides: [
        { image: 'assets/community/gsp-bootcamp-hero.jpg', title: 'ARCHIVE 01\nFIRST-GEN DROP', cta: 'Shop now', filter: 'all' },
        { image: 'assets/community/gsp-mentorship-session.jpg', title: 'HEAVY FLEECE.\nSHARP THOUGHT.', cta: 'Shop apparel', filter: 'apparel' },
        { image: 'assets/community/eklavya-cohort-group.jpg', title: 'BAKERY PRASAD\n× GSP TOTES', cta: 'View totes', filter: 'accessories' },
      ],
    },
    featured: [],
  };

  if (!getSupabaseConfig().configured) return res.status(200).json(fallback);

  try {
    const [products, settingsRows, couponsRows, featuredRows] = await Promise.all([
      supabaseRest('products?active=eq.true&order=sort_order.asc,name.asc').catch(() => null),
      supabaseRest('site_settings?id=eq.main&limit=1').catch(() => null),
      supabaseRest('coupons?active=eq.true&select=code,discount_percent').catch(() => null),
      supabaseRest('featured_media?featured=eq.true&order=sort_order.asc,created_at.desc&limit=60').catch(() => null),
    ]);

    const coupons = {};
    if (Array.isArray(couponsRows)) {
      couponsRows.forEach((c) => { coupons[String(c.code).toUpperCase()] = Number(c.discount_percent) || 0; });
    }

    return res.status(200).json({
      source: 'supabase',
      products: Array.isArray(products) && products.length ? products.map(mapProduct) : fallback.products,
      coupons: Array.isArray(couponsRows) ? coupons : fallback.coupons,
      settings: Array.isArray(settingsRows) && settingsRows[0] ? settingsRows[0] : fallback.settings,
      featured: Array.isArray(featuredRows) ? featuredRows : [],
    });
  } catch (err) {
    console.warn('GET /api/storefront fallback:', err.message);
    return res.status(200).json(fallback);
  }
};
