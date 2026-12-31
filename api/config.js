const { getSupabaseConfig } = require('./_lib/supabase');

// Exposes ONLY public client-side Supabase Auth settings (never the service role key).
module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { url, anonKey, configured } = getSupabaseConfig();
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    configured,
    supabaseUrl: configured ? url : null,
    supabaseAnonKey: configured ? anonKey : null,
  });
};
