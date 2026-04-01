import { rateLimit } from '../_middleware.js';

export default function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!rateLimit(req, res)) return;
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { json } = req.body || {};
  
  if (!json) {
    return res.status(400).json({ error: 'Missing required field: json' });
  }

  try {
    const parsed = JSON.parse(json);
    const type = Array.isArray(parsed) ? 'array' : typeof parsed;
    
    const stats = {
      valid: true,
      type,
      length: json.length,
    };

    if (type === 'object' && parsed !== null) {
      stats.keys = Object.keys(parsed).length;
      stats.depth = getDepth(parsed);
    } else if (type === 'array') {
      stats.items = parsed.length;
      stats.depth = getDepth(parsed);
    }

    res.status(200).json(stats);
  } catch (err) {
    const match = err.message.match(/position (\d+)/);
    const position = match ? parseInt(match[1]) : null;
    
    res.status(200).json({
      valid: false,
      error: err.message,
      ...(position !== null ? { position } : {})
    });
  }
}

function getDepth(obj, depth = 0) {
  if (typeof obj !== 'object' || obj === null) return depth;
  let maxDepth = depth;
  for (const val of Object.values(obj)) {
    maxDepth = Math.max(maxDepth, getDepth(val, depth + 1));
  }
  return maxDepth;
}
