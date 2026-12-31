const { requireAdmin } = require('../_lib/auth');
const { getSupabaseConfig } = require('../_lib/supabase');

const ALLOWED = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch { return {}; } }
  return req.body;
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const admin = await requireAdmin(req, res);
  if (!admin) return;

  const { url, serviceKey } = getSupabaseConfig();
  const b = parseBody(req);
  const contentType = String(b.contentType || '').toLowerCase();
  const ext = ALLOWED[contentType];
  if (!ext) return res.status(400).json({ error: 'Allowed formats: JPG, PNG, WebP, MP4, WebM, MOV.' });
  const rawName = String(b.fileName || 'upload').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
  const folder = b.folder === 'products' ? 'products' : b.folder === 'hero' ? 'hero' : 'featured';
  const objectPath = `${folder}/${Date.now()}-${rawName}.${ext}`;

  try {
    // Request a one-time signed upload URL so even large HD videos upload directly from the browser!
    if (b.mode === 'signed') {
      const signRes = await fetch(`${url}/storage/v1/object/upload/sign/featured-media/${objectPath}`, {
        method: 'POST',
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const signData = await signRes.json().catch(() => ({}));
      if (!signRes.ok) throw new Error(signData.message || signData.error || 'Could not create upload URL.');
      const signedPath = signData.url.startsWith('http') ? signData.url : `${url}/storage/v1${signData.url}`;
      return res.status(200).json({
        ok: true,
        uploadUrl: signedPath,
        publicUrl: `${url}/storage/v1/object/public/featured-media/${objectPath}`,
        path: objectPath,
      });
    }

    // Small base64 fallback upload
    if (!b.dataBase64) return res.status(400).json({ error: 'Missing file data.' });
    const buf = Buffer.from(b.dataBase64, 'base64');
    if (buf.length > 4 * 1024 * 1024) return res.status(400).json({ error: 'Use signed upload for files over 4MB.' });
    const upRes = await fetch(`${url}/storage/v1/object/featured-media/${objectPath}`, {
      method: 'POST',
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': contentType, 'x-upsert': 'true' },
      body: buf,
    });
    if (!upRes.ok) {
      const errData = await upRes.json().catch(() => ({}));
      throw new Error(errData.message || 'Storage upload failed.');
    }
    return res.status(200).json({ ok: true, publicUrl: `${url}/storage/v1/object/public/featured-media/${objectPath}`, path: objectPath });
  } catch (err) {
    console.error('/api/admin/upload error:', err);
    return res.status(500).json({ error: err.message || 'Upload failed.' });
  }
};
