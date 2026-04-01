import crypto from 'crypto';
import { rateLimit } from './_middleware.js';

export default function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!rateLimit(req, res)) return;
  
  const count = Math.min(Math.max(parseInt(req.query.count) || 1, 1), 100);
  
  const uuids = [];
  for (let i = 0; i < count; i++) {
    uuids.push(crypto.randomUUID());
  }

  res.status(200).json({
    version: 'v4',
    count: uuids.length,
    uuids: count === 1 ? undefined : uuids,
    uuid: count === 1 ? uuids[0] : undefined,
  });
}
