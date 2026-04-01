import { rateLimit } from '../_middleware.js';

export default function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!rateLimit(req, res)) return;
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { encoded } = req.body || {};
  if (!encoded) return res.status(400).json({ error: 'Missing required field: encoded' });

  try {
    const decoded = Buffer.from(encoded, 'base64').toString('utf-8');
    res.status(200).json({
      decoded,
      inputLength: encoded.length,
      outputLength: decoded.length,
    });
  } catch (err) {
    res.status(400).json({ error: 'Invalid Base64 input', details: err.message });
  }
}
