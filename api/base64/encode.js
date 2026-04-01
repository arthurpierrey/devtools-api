import { rateLimit } from '../_middleware.js';

export default function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!rateLimit(req, res)) return;
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { text } = req.body || {};
  if (!text) return res.status(400).json({ error: 'Missing required field: text' });

  const encoded = Buffer.from(text, 'utf-8').toString('base64');
  
  res.status(200).json({
    encoded,
    inputLength: text.length,
    outputLength: encoded.length,
  });
}
