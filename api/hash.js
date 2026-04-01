import crypto from 'crypto';
import { rateLimit } from './_middleware.js';

export default function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!rateLimit(req, res)) return;
  
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const { text, algorithm = 'sha256', hmacKey } = req.body || {};
  
  if (!text) {
    return res.status(400).json({ error: 'Missing required field: text' });
  }

  const validAlgorithms = ['md5', 'sha1', 'sha256', 'sha512'];
  const algo = algorithm.toLowerCase();
  
  if (!validAlgorithms.includes(algo)) {
    return res.status(400).json({ error: `Invalid algorithm. Use: ${validAlgorithms.join(', ')}` });
  }

  try {
    let hash;
    if (hmacKey) {
      hash = crypto.createHmac(algo, hmacKey).update(text).digest('hex');
    } else {
      hash = crypto.createHash(algo).update(text).digest('hex');
    }

    // Generate all algorithms if requested
    const allHashes = {};
    if (algorithm === 'all') {
      for (const a of validAlgorithms) {
        allHashes[a] = crypto.createHash(a).update(text).digest('hex');
      }
    }

    res.status(200).json({
      input: text.substring(0, 100) + (text.length > 100 ? '...' : ''),
      algorithm: algo,
      hash,
      ...(hmacKey ? { type: 'hmac' } : { type: 'hash' }),
      ...(algorithm === 'all' ? { allHashes } : {}),
      length: hash.length,
    });
  } catch (err) {
    res.status(500).json({ error: 'Hash generation failed', details: err.message });
  }
}
