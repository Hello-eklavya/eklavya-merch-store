const { getSupabaseConfig, supabaseRest } = require('./_lib/supabase');

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return req.body;
}

function cleanStr(v, max = 500) {
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const b = parseBody(req);
  // Silent honeypot check against bots
  if (b._hp) return res.status(200).json({ ok: true, id: 'ok' });

  const full_name = cleanStr(b.full_name, 120);
  const email = cleanStr(b.email, 160).toLowerCase();
  const instagram_handle = cleanStr(b.instagram_handle, 80).replace(/^@/, '');
  const discipline = cleanStr(b.discipline, 80) || 'Illustration';
  const portfolio_url = cleanStr(b.portfolio_url, 500);
  const artwork_url = cleanStr(b.artwork_url, 500);
  const pitch = cleanStr(b.pitch, 1200);

  if (full_name.length < 2) return res.status(400).json({ error: 'Please enter your name.' });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (pitch.length < 10) return res.status(400).json({ error: 'Tell us a little about your artwork or idea.' });

  if (portfolio_url && !/^https?:\/\//i.test(portfolio_url)) {
    return res.status(400).json({ error: 'Portfolio link must start with https:// or http://' });
  }
  if (artwork_url && !/^https?:\/\//i.test(artwork_url)) {
    return res.status(400).json({ error: 'Sample artwork link must start with https:// or http://' });
  }

  if (!getSupabaseConfig().configured) {
    return res.status(200).json({ ok: true, preview: true, message: 'Application received (preview mode).' });
  }

  try {
    const created = await supabaseRest('artist_applications', {
      method: 'POST',
      headers: { Prefer: 'return=representation' },
      body: {
        full_name,
        email,
        instagram_handle,
        discipline,
        portfolio_url,
        artwork_url,
        pitch,
        status: 'new',
      },
    });
    return res.status(201).json({
      ok: true,
      id: created && created[0] ? created[0].id : null,
      message: 'Submitted! Our curation team reviews Open Call entries weekly.',
    });
  } catch (err) {
    console.error('POST /api/artist-applications error:', err);
    return res.status(500).json({ error: 'Could not save your submission right now. Please email hello@eklavyaindia.org.' });
  }
};
