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
        desc: '400 GSM drop-shoulder combed fleece. Minimal scholarly editions with subtle @gsp.eklavya hem mark.',
        styles: [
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
        desc: '240 GSM drop-shoulder boxy tee with matte editorial prints and subtle @gsp.eklavya hem mark.',
        styles: [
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
        contain: true,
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
