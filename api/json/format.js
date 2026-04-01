import { rateLimit } from '../_middleware.js';

export default function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!rateLimit(req, res)) return;
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { json, indent = 2, minify = false } = req.body || {};
  
  if (!json) {
    return res.status(400).json({ error: 'Missing required field: json' });
  }

  try {
    const parsed = JSON.parse(json);
    const formatted = minify 
      ? JSON.stringify(parsed) 
      : JSON.stringify(parsed, null, indent);

    res.status(200).json({
      valid: true,
      formatted,
      stats: {
        inputLength: json.length,
        outputLength: formatted.length,
        keys: typeof parsed === 'object' && parsed !== null ? Object.keys(parsed).length : 0,
        type: Array.isArray(parsed) ? 'array' : typeof parsed,
      }
    });
  } catch (err) {
    // Try to give useful error position
    const match = err.message.match(/position (\d+)/);
    const position = match ? parseInt(match[1]) : null;
    
    res.status(200).json({
      valid: false,
      error: err.message,
      ...(position !== null ? { 
        position,
        context: json.substring(Math.max(0, position - 20), position + 20)
      } : {})
    });
  }
}
