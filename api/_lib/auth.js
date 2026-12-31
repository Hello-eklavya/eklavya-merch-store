const { getSupabaseConfig, supabaseRest } = require('./supabase');

function parseEnvAdminEmails() {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

async function requireAdmin(req, res) {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    res.status(503).json({
      error: 'Database is not configured yet. Add SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in Vercel.',
    });
    return null;
  }

  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return null;
  }

  const token = match[1].trim();
  const userRes = await fetch(`${url}/auth/v1/user`, {
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${token}`,
    },
  });

  if (!userRes.ok) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return null;
  }

  const user = await userRes.json();
  const email = (user && user.email ? user.email : '').trim().toLowerCase();
  if (!email) {
    res.status(403).json({ error: 'Admin account email missing.' });
    return null;
  }

  // Check env allowlist first, then public.admin_users table
  const envAllowed = parseEnvAdminEmails();
  if (envAllowed.includes(email)) {
    return { id: user.id, email };
  }

  try {
    const rows = await supabaseRest(
      `admin_users?email=eq.${encodeURIComponent(email)}&select=email`,
    );
    if (Array.isArray(rows) && rows.length > 0) {
      return { id: user.id, email };
    }
  } catch (err) {
    console.error('admin_users check failed:', err.message);
  }

  res.status(403).json({
    error: `Access denied for ${email}. Add this email to the admin_users table in Supabase or ADMIN_EMAILS in Vercel.`,
  });
  return null;
}

module.exports = { requireAdmin };
