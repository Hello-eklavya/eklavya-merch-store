// Authoritative server-side product catalog (synced with index.html CATALOG).
// All order pricing is re-calculated from this source so browser edits cannot alter totals.

const FREE_SHIPPING_THRESHOLD = 999;
const FLAT_SHIPPING_FEE = 79;

const DEFAULT_COUPONS = {
  FIRSTGEN10: 10,
  EKLAVYA20: 20,
};

const CATALOG = [
      {
        id: 'oversized-tees',
        name: 'Eklavya Oversized Graphic Tee',
        category: 'apparel',
        categoryLabel: 'Apparel · 240 GSM Combed Cotton',
        price: 699,
        mrp: 899,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        desc: '240 GSM drop-shoulder oversized tee with matte archival screen prints.',
        styles: [
          { id: 'tee-gsp', name: 'Cream — Global Scholars Program', theme: 'gsp', color: '#f3ebd8', img: 'assets/merch/tee_s1_gsp.jpg' },
          { id: 'tee-reformers', name: 'Washed Black — Radical Reformers', theme: 'reformers', color: '#2b2c2e', img: 'assets/merch/tee_s2_reformers.jpg' },
          { id: 'tee-thought', name: 'Forest Green — Eklavya Icon & Thought', theme: 'thought', color: '#214533', img: 'assets/merch/tee_s3_thought.jpg' },
          { id: 'tee-aim', name: 'Charcoal Black — Ultimate Aim Crest', theme: 'thought', color: '#1f2022', img: 'assets/merch/tee_s4_aim.jpg' }
        ]
      },
      {
        id: 'tote-bags',
        name: 'Heavy Canvas Scholar Tote Bag',
        category: 'accessories',
        categoryLabel: 'Accessories · 12 oz Organic Canvas',
        price: 399,
        mrp: 549,
        sizes: ['Standard (15" x 16")'],
        desc: 'Reinforced 12 oz unbleached cotton canvas tote built for laptops, hardcovers, and field notes.',
        styles: [
          { id: 'tote-gsp', name: 'Natural — Global Scholars Program', theme: 'gsp', color: '#e8dec9', img: 'assets/merch/tote_s1_gsp.jpg' },
          { id: 'tote-reformers', name: 'Natural — Radical Reformers', theme: 'reformers', color: '#b9482e', img: 'assets/merch/tote_s2_reformers.jpg' },
          { id: 'tote-thought', name: 'Natural — Eklavya Icon & Thought', theme: 'thought', color: '#5b3416', img: 'assets/merch/tote_s3_thought.jpg' },
          { id: 'tote-grassroots', name: 'Natural — From Grassroots to Global', theme: 'gsp', color: '#422006', img: 'assets/merch/tote_s4_grassroots.jpg' }
        ]
      },
      {
        id: 'embroidered-caps',
        name: 'First-Gen Scholar Heritage Cap',
        category: 'accessories',
        categoryLabel: 'Accessories · 6-Panel Cotton Twill',
        price: 449,
        mrp: 599,
        sizes: ['Adjustable Strap'],
        desc: '6-panel brushed forest green cotton twill cap with 3D gold thread First-Gen Scholar embroidery and curved brim detailing.',
        styles: [
          { id: 'cap-scholar', name: 'Forest Green — First-Gen Scholar', theme: 'thought', color: '#2a5841', img: 'assets/merch/cap_s4_scholar.jpg' }
        ]
      },
      {
        id: 'keychains',
        name: 'Enamel & Leather Collector Keychain',
        category: 'accessories',
        categoryLabel: 'Accessories · Die-Cast Brass & Leather',
        price: 249,
        mrp: 349,
        sizes: ['Collector Edition'],
        desc: 'Cloisonné enamel medallions, antique brass hex fobs, and embossed full-grain leather keychains.',
        styles: [
          { id: 'kc-gsp', name: 'Gold & Navy — Global Scholars Coin', theme: 'gsp', color: '#1f3359', img: 'assets/merch/keychain_s1_gsp.jpg' },
          { id: 'kc-reformers', name: 'Antique Brass — Radical Reformers Hex', theme: 'reformers', color: '#8f6b32', img: 'assets/merch/keychain_s2_reformers.jpg' },
          { id: 'kc-thought', name: 'Gold Die-Cut — Eklavya Crest + Quote Tag', theme: 'thought', color: '#c48f29', img: 'assets/merch/keychain_s3_thought.jpg' },
          { id: 'kc-crest', name: 'Brass Chain — Classic Eklavya Emblem', theme: 'thought', color: '#a57227', img: 'assets/merch/keychain_s4_crest.jpg' },
          { id: 'kc-leather', name: 'Saddle Leather — Eklavya India Strap', theme: 'gsp', color: '#5c3317', img: 'assets/merch/keychain_s5_leather.jpg' }
        ]
      },
      {
        id: 'hardcover-journals',
        name: 'Gold-Foil Hardcover Scholar Journal',
        category: 'stationery',
        categoryLabel: 'Stationery · 192 Ruled Ivory Pages',
        price: 499,
        mrp: 649,
        sizes: ['A5 Hardcover (100 GSM)'],
        desc: 'Linen-textured A5 hardcover notebook with metallic gold foil embossing and 100 GSM ivory pages.',
        styles: [
          { id: 'nb-gsp', name: 'Royal Navy — Global Scholars Program', theme: 'gsp', color: '#1f3052', img: 'assets/merch/notebook_s1_gsp.jpg' },
          { id: 'nb-reformers', name: 'Espresso Brown — Radical Reformers', theme: 'reformers', color: '#4b2f21', img: 'assets/merch/notebook_s2_reformers.jpg' },
          { id: 'nb-thought', name: 'Matte Black — Eklavya Icon & Thought', theme: 'thought', color: '#1b1b1d', img: 'assets/merch/notebook_s3_thought.jpg' },
          { id: 'nb-crest', name: 'Textured Black — Foundation Foil Crest', theme: 'thought', color: '#262629', img: 'assets/merch/notebook_s4_crest.jpg' }
        ]
      },
      {
        id: 'tasseled-bookmarks',
        name: 'Tasseled Scholar Bookmark',
        category: 'stationery',
        categoryLabel: 'Stationery · 400 GSM Textured Card',
        price: 149,
        mrp: 199,
        sizes: ['Single Bookmark + Silk Tassel'],
        desc: '400 GSM cotton-textured bookmark topped with a woven silk tassel and gold-foil artwork.',
        styles: [
          { id: 'bm-gsp', name: 'Ivory & Navy — Global Scholars Program', theme: 'gsp', color: '#f2ece0', img: 'assets/merch/bookmark_s1_gsp.jpg' },
          { id: 'bm-reformers', name: 'Terracotta — Radical Reformers', theme: 'reformers', color: '#9c3e26', img: 'assets/merch/bookmark_s2_reformers.jpg' },
          { id: 'bm-thought', name: 'Forest Green — Ultimate Aim Quote', theme: 'thought', color: '#244535', img: 'assets/merch/bookmark_s3_thought.jpg' },
          { id: 'bm-educate', name: 'Cream & Gold — Educate. Agitate. Organize.', theme: 'reformers', color: '#ede7db', img: 'assets/merch/bookmark_s4_educate.jpg' },
          { id: 'bm-rewrite', name: 'Forest Green — Rewrite The Future', theme: 'gsp', color: '#1e4231', img: 'assets/merch/bookmark_s5_rewrite.jpg' }
        ]
      },
      {
        id: 'sticker-packs',
        name: 'Waterproof Die-Cut Sticker Pack',
        category: 'stationery',
        categoryLabel: 'Stationery · Matte Vinyl (UV Safe)',
        price: 199,
        mrp: 279,
        sizes: ['Pack of 4–6 Stickers'],
        desc: 'Weatherproof matte vinyl decals for laptops, bottles, and study desks.',
        styles: [
          { id: 'st-gsp', name: 'Pack 1 — Global Scholars (4 Stickers)', theme: 'gsp', color: '#1e3a5f', img: 'assets/merch/stickers_s1_gsp.jpg' },
          { id: 'st-reformers', name: 'Pack 2 — Radical Reformers (4 Stickers)', theme: 'reformers', color: '#a8422b', img: 'assets/merch/stickers_s2_reformers.jpg' },
          { id: 'st-thought', name: 'Pack 3 — Eklavya Icon & Quotes (4 Stickers)', theme: 'thought', color: '#5c3818', img: 'assets/merch/stickers_s3_thought.jpg' },
          { id: 'st-mega', name: 'Pack 4 — Grassroots Movement (6 Stickers)', theme: 'gsp', color: '#c48234', img: 'assets/merch/stickers_s4_mega.jpg' }
        ]
      },
      {
        id: 'signature-pens',
        name: 'Signature Brass-Trim Metal Pen',
        category: 'stationery',
        categoryLabel: 'Stationery · Weighted Rollerball',
        price: 349,
        mrp: 449,
        sizes: ['0.7mm Smooth Ink + Box'],
        desc: 'Weighted brass-accented metal rollerball laser-engraved with Eklavya emblems.',
        styles: [
          { id: 'pen-gsp', name: 'Royal Navy & Gold — Global Scholars', theme: 'gsp', color: '#1e3054', img: 'assets/merch/pen_s1_gsp.jpg' },
          { id: 'pen-reformers', name: 'Matte Black & Brass — Radical Reformers', theme: 'reformers', color: '#453b31', img: 'assets/merch/pen_s2_reformers.jpg' },
          { id: 'pen-thought', name: 'Jet Black & Gold — Ultimate Aim Quote', theme: 'thought', color: '#18181a', img: 'assets/merch/pen_s3_thought.jpg' },
          { id: 'pen-crest', name: 'Matte Black & Gold — Global Scholars Clip', theme: 'gsp', color: '#232326', img: 'assets/merch/pen_s4_crest.jpg' }
        ]
      }
    ];

const PRODUCT_MAP = new Map(CATALOG.map((p) => [p.id, p]));

function findStyle(product, styleId) {
  if (!product) return null;
  return product.styles.find((s) => s.id === styleId) || null;
}

function computeTotals(items, discountPercent) {
  const subtotal = items.reduce((sum, item) => sum + item.unit_price_inr * item.qty, 0);
  const pct = Math.max(0, Math.min(100, Number(discountPercent) || 0));
  const discount = Math.round(subtotal * (pct / 100));
  const afterDiscount = Math.max(0, subtotal - discount);
  const shipping = afterDiscount === 0 ? 0 : (afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE);
  const total = afterDiscount + shipping;
  return { subtotal, discount, shipping, total, discountPercent: pct };
}

module.exports = {
  CATALOG,
  PRODUCT_MAP,
  DEFAULT_COUPONS,
  FREE_SHIPPING_THRESHOLD,
  FLAT_SHIPPING_FEE,
  findStyle,
  computeTotals,
};
