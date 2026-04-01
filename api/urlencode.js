import { rateLimit } from './_middleware.js';

export default function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!rateLimit(req, res)) return;
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { text, decode = false, component = true } = req.body || {};
  if (!text) return res.status(400).json({ error: 'Missing required field: text' });

  try {
    let result;
    if (decode) {
      result = component ? decodeURIComponent(text) : decodeURI(text);
    } else {
      result = component ? encodeURIComponent(text) : encodeURI(text);
    }

    res.status(200).json({
      input: text,
      output: result,
      operation: decode ? 'decode' : 'encode',
      mode: component ? 'component' : 'full',
    });
  } catch (err) {
    res.status(400).json({ error: 'Encoding/decoding failed', details: err.message });
  }
}
