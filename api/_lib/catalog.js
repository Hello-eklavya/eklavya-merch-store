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
        id: 'gsp-hoodies',
        name: 'GSP Heavyweight Hoodie',
        category: 'apparel',
        categoryLabel: 'Apparel · 400 GSM Fleece',
        price: 1499,
        mrp: 1899,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        desc: '400 GSM drop-shoulder combed fleece featuring Bakery Prasad × GSP & archival editions with subtle @gsp.eklavya mark.',
        styles: [
          { id: 'hoodie-bp-jaatimukt', name: 'Oatmeal — Jaati-Mukt Bharat (Bakery Prasad)', theme: 'reformers', color: '#e6b818', img: 'assets/merch/hoodie_bp_1_jaatimukt.jpg' },
          { id: 'hoodie-bp-eao', name: 'Obsidian — Educate. Agitate. Organise.', theme: 'reformers', color: '#dc2626', img: 'assets/merch/hoodie_bp_2_eao.jpg' },
          { id: 'hoodie-bp-baldwin', name: 'Charcoal — Disturb The Peace (Bakery Prasad)', theme: 'thought', color: '#1f8a96', img: 'assets/merch/hoodie_bp_3_baldwin.jpg' },
          { id: 'hoodie-bp-1848', name: 'Cobalt — 1848 First Rebellion (Savitribai)', theme: 'reformers', color: '#1d4ed8', img: 'assets/merch/hoodie_bp_4_1848.jpg' },
          { id: 'hoodie-oat', name: 'Oatmeal — First-Gen Scholar (Front & Back)', theme: 'gsp', color: '#dcd2c0', img: 'assets/merch/hoodie_gsp_oat_front.jpg', backImg: 'assets/merch/hoodie_gsp_oat_back.jpg' },
          { id: 'hoodie-charcoal', name: 'Acid Charcoal — Global Scholars', theme: 'gsp', color: '#3b3d40', img: 'assets/merch/hoodie_gsp_charcoal_globe.jpg' },
          { id: 'hoodie-savitribai', name: 'Slate — Savitribai Phule (1848)', theme: 'reformers', color: '#6b727a', img: 'assets/merch/hoodie_gsp_slate_savitribai.jpg' },
          { id: 'hoodie-obsidian', name: 'Obsidian — Sovereign Republic', theme: 'thought', color: '#1b1b1d', img: 'assets/merch/hoodie_gsp_obsidian_mind.jpg' }
        ]
      },
      {
        id: 'oversized-tees',
        name: 'GSP Oversized Graphic Tee',
        category: 'apparel',
        categoryLabel: 'Apparel · 240 GSM Combed Cotton',
        price: 699,
        mrp: 899,
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        desc: '240 GSM drop-shoulder boxy tee featuring Bakery Prasad × GSP & scholarly minimalist prints with subtle @gsp.eklavya mark.',
        styles: [
          { id: 'tee-bp-jaatimukt', name: 'Bone — Jaati-Mukt Bharat (Bakery Prasad)', theme: 'reformers', color: '#e6b818', img: 'assets/merch/tee_bp_1_jaatimukt.jpg' },
          { id: 'tee-bp-phule', name: 'Charcoal — Phule Liberation (Bakery Prasad)', theme: 'reformers', color: '#b91c1c', img: 'assets/merch/tee_bp_2_phule.jpg' },
          { id: 'tee-bp-baldwin', name: 'Bone — Disturb The Peace (Bakery Prasad)', theme: 'thought', color: '#1f8a96', img: 'assets/merch/tee_bp_3_baldwin.jpg' },
          { id: 'tee-bp-fist', name: 'Charcoal — Solidarity Fist (Bakery Prasad)', theme: 'thought', color: '#1d4ed8', img: 'assets/merch/tee_bp_4_fist.jpg' },
          { id: 'tee-bp-casteless', name: 'Charcoal — Casteless By Design', theme: 'reformers', color: '#dc2626', img: 'assets/merch/tee_bp_5_casteless.jpg' },
          { id: 'tee-mind', name: 'Charcoal — Cultivate The Mind', theme: 'gsp', color: '#3c3e40', img: 'assets/merch/tee_gsp_charcoal_mind.jpg' },
          { id: 'tee-savitribai', name: 'Bone — First Rebellion (1848)', theme: 'reformers', color: '#ece5d8', img: 'assets/merch/tee_gsp_bone_savitribai.jpg' },
          { id: 'tee-global', name: 'Forest Pine — Global Scholars', theme: 'gsp', color: '#264435', img: 'assets/merch/tee_gsp_pine_global.jpg' },
          { id: 'tee-preamble', name: 'Stone Slate — Preamble Archive', theme: 'reformers', color: '#8f9294', img: 'assets/merch/tee_gsp_slate_preamble.jpg' },
          { id: 'tee-library', name: 'Taupe — Borrow Books. Return Ideas.', theme: 'thought', color: '#6e6055', img: 'assets/merch/tee_gsp_taupe_library.jpg' }
        ]
      },
      {
        id: 'tote-bags',
        name: 'Bakery Prasad × GSP Canvas Tote Bag',
        category: 'accessories',
        categoryLabel: 'Accessories · 12 oz Organic Canvas',
        price: 399,
        mrp: 549,
        sizes: ['Standard (15" x 16")'],
        desc: 'Reinforced 12 oz unbleached cotton canvas tote featuring official Bakery Prasad (Siddhesh Gautam) archival artworks in collaboration with GSP.',
        styles: [
          { id: 'tote-bp-jaatimukt', name: 'Jaati-Mukt Bharat — Casteless India', theme: 'reformers', color: '#e6b818', img: 'assets/merch/tote_bp_1_jaatimukt.jpg' },
          { id: 'tote-bp-ambedkar', name: 'Dr. B.R. Ambedkar — Mooknayak Archive', theme: 'reformers', color: '#1f508c', img: 'assets/merch/tote_bp_2_ambedkar.jpg' },
          { id: 'tote-bp-phule', name: 'Phule — Knowledge & Liberation', theme: 'reformers', color: '#a82b24', img: 'assets/merch/tote_bp_3_phule.jpg' },
          { id: 'tote-bp-roti', name: 'Shared Roti — Questions & Equality', theme: 'thought', color: '#7a5c44', img: 'assets/merch/tote_bp_4_roti.jpg' },
          { id: 'tote-bp-artists', name: 'Artists Disturb The Peace — Baldwin', theme: 'thought', color: '#1f8a96', img: 'assets/merch/tote_bp_5_artists.jpg' }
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
        name: 'GSP Archival Acrylic Keychain',
        category: 'accessories',
        categoryLabel: 'Accessories · Polished Acrylic & Steel Ring',
        price: 249,
        mrp: 349,
        sizes: ['Collector Edition'],
        desc: 'Glossy printed rounded-edge acrylic tag with polished silver eyelet, curb chain, and split ring. Artwork designed by Ajay Gaikwad.',
        contain: true,
        styles: [
          { id: 'kc-emancipator', name: 'Emancipator — Educate, Agitate, Organise', theme: 'reformers', color: '#dc2626', img: 'assets/merch/keychain_gsp_1_emancipator.jpg' },
          { id: 'kc-ambedkar', name: 'Ambedkar — Stacked Red Edition', theme: 'reformers', color: '#e11d48', img: 'assets/merch/keychain_gsp_2_ambedkar.jpg' },
          { id: 'kc-rebels', name: 'The World Owes Much to Rebels', theme: 'thought', color: '#1e3a8a', img: 'assets/merch/keychain_gsp_3_rebels.jpg' },
          { id: 'kc-life', name: 'Life Should Be Great Rather Than Long', theme: 'gsp', color: '#1d4ed8', img: 'assets/merch/keychain_gsp_4_life.jpg' }
        ]
      },
      {
        id: 'hardcover-journals',
        name: 'Bakery Prasad × GSP Hardcover Diary',
        category: 'stationery',
        categoryLabel: 'Stationery · 192 Ruled Ivory Pages',
        price: 499,
        mrp: 649,
        sizes: ['A5 Hardcover (100 GSM)'],
        desc: 'Linen-wrapped A5 hardcover diary with woven ribbon bookmark and 192 ruled ivory pages featuring official Bakery Prasad artworks.',
        styles: [
          { id: 'nb-bp-jaatimukt', name: 'Marigold & Cream — Jaati-Mukt Bharat', theme: 'reformers', color: '#e6b818', img: 'assets/merch/diary_bp_1_jaatimukt.jpg' },
          { id: 'nb-bp-phule', name: 'Cobalt Spine — Phule Knowledge & Liberation', theme: 'reformers', color: '#1d4ed8', img: 'assets/merch/diary_bp_2_phule.jpg' },
          { id: 'nb-bp-ambedkar', name: 'Indigo Spine — Mooknayak Archive', theme: 'gsp', color: '#1f3052', img: 'assets/merch/diary_bp_3_ambedkar.jpg' },
          { id: 'nb-bp-fist', name: 'Crimson Spine — Solidarity Fist', theme: 'thought', color: '#b91c1c', img: 'assets/merch/diary_bp_4_fist.jpg' }
        ]
      },
      {
        id: 'tasseled-bookmarks',
        name: 'GSP Archival Die-Cut Bookmark',
        category: 'stationery',
        categoryLabel: 'Stationery · 400 GSM Matte Card + Brass Eyelet',
        price: 149,
        mrp: 199,
        sizes: ['2" × 6" Die-Cut + Sleeve'],
        desc: '400 GSM textured matte archival bookmark with dedicated brass-eyelet punch tab and companion dark-espresso collector sleeve card.',
        styles: [
          { id: 'bm-freedom', name: 'Freedom of Mind — Ambedkar', theme: 'gsp', color: '#1550b8', img: 'assets/merch/bookmark_gsp_1_freedom.jpg' },
          { id: 'bm-marathi', name: 'Shika, Sanghatit Vha, Sangharsh Kara', theme: 'reformers', color: '#1d3257', img: 'assets/merch/bookmark_gsp_2_marathi.jpg' },
          { id: 'bm-educate', name: 'Educate, Agitate, Organise', theme: 'reformers', color: '#facc15', img: 'assets/merch/bookmark_gsp_3_educate.jpg' },
          { id: 'bm-mission', name: 'Grassroots Leadership Edition', theme: 'gsp', color: '#9c5221', img: 'assets/merch/bookmark_gsp_4_mission.jpg' },
          { id: 'bm-phule', name: 'Vidye Vina Mati Geli — Phule', theme: 'reformers', color: '#b91c1c', img: 'assets/merch/bookmark_gsp_5_phule.jpg' },
          { id: 'bm-muktidata', name: 'Muktidata — Ambedkar', theme: 'thought', color: '#1e40af', img: 'assets/merch/bookmark_gsp_6_muktidata.jpg' },
          { id: 'bm-bodhisattva', name: 'Bodhisattva — Ambedkar', theme: 'thought', color: '#1e3a8a', img: 'assets/merch/bookmark_gsp_7_bodhisattva.jpg' }
        ]
      },
      {
        id: 'sticker-packs',
        name: 'Bakery Prasad × GSP Sticker Pack',
        category: 'stationery',
        categoryLabel: 'Stationery · Matte Die-Cut Vinyl',
        price: 199,
        mrp: 279,
        sizes: ['Pack of 4–7 Stickers'],
        desc: 'Weatherproof UV-safe matte die-cut vinyl sticker sheets featuring Bakery Prasad & GSP archival artworks.',
        styles: [
          { id: 'st-bp-bakery', name: 'Bakery Prasad Core (4 Stickers)', theme: 'reformers', color: '#e6b818', img: 'assets/merch/stickers_bp_1_bakery.jpg' },
          { id: 'st-bp-reformers', name: 'Ambedkar Archive (4 Stickers)', theme: 'reformers', color: '#dc2626', img: 'assets/merch/stickers_bp_2_reformers.jpg' },
          { id: 'st-bp-rebels', name: 'Rebels & Scholars (4 Stickers)', theme: 'thought', color: '#1f8a96', img: 'assets/merch/stickers_bp_3_rebels.jpg' },
          { id: 'st-bp-complete', name: 'Complete Rebel Sheet (7 Stickers)', theme: 'gsp', color: '#1d4ed8', img: 'assets/merch/stickers_bp_4_complete.jpg' }
        ]
      },
      {
        id: 'signature-pens',
        name: 'GSP Archival Metal Pen & Sleeve',
        category: 'stationery',
        categoryLabel: 'Stationery · 0.7mm Anodized Rollerball',
        price: 349,
        mrp: 449,
        sizes: ['0.7mm + Collector Sleeve'],
        desc: 'Weighted anodized aluminum 0.7mm rollerball pen paired with a matching Bakery Prasad / GSP collector slipcase sleeve.',
        styles: [
          { id: 'pen-bp-jaatimukt', name: 'Marigold & Black — Jaati-Mukt Bharat', theme: 'reformers', color: '#e6b818', img: 'assets/merch/pen_bp_1_jaatimukt.jpg' },
          { id: 'pen-bp-cobalt', name: 'Cobalt & Silver — Educate, Agitate, Organise', theme: 'gsp', color: '#1d4ed8', img: 'assets/merch/pen_bp_2_cobalt.jpg' },
          { id: 'pen-bp-crimson', name: 'Crimson & Brass — Phule Liberation (1848)', theme: 'reformers', color: '#b91c1c', img: 'assets/merch/pen_bp_3_crimson.jpg' },
          { id: 'pen-bp-teal', name: 'Teal & Gold — Disturb The Peace', theme: 'thought', color: '#1f8a96', img: 'assets/merch/pen_bp_4_teal.jpg' }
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
