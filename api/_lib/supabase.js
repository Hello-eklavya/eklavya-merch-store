// Lightweight Supabase REST helper using native fetch (zero npm dependencies).

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const anonKey = process.env.SUPABASE_ANON_KEY || '';
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return {
    url,
    anonKey,
    serviceKey,
    configured: Boolean(url && anonKey && serviceKey),
  };
}

async function supabaseRest(path, options = {}) {
  const { url, serviceKey, configured } = getSupabaseConfig();
  if (!configured) {
    const err = new Error('Supabase environment variables are not configured.');
    err.status = 503;
    throw err;
  }

  const headers = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  const res = await fetch(`${url}/rest/v1/${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    const msg =
      (data && (data.message || data.hint || data.error_description || data.error)) ||
      `Supabase request failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.details = data;
    throw err;
  }

  return data;
}

module.exports = { getSupabaseConfig, supabaseRest };
