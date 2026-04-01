// Simple rate limiting middleware using Vercel KV or in-memory fallback
// For production, use Vercel KV or Upstash Redis

const rateLimits = new Map();
const FREE_LIMIT = 100; // requests per day
const WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours

function getClientIP(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 
         req.headers['x-real-ip'] || 
         'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  const record = rateLimits.get(ip);
  
  if (!record || now - record.windowStart > WINDOW_MS) {
    rateLimits.set(ip, { windowStart: now, count: 1 });
    return { allowed: true, remaining: FREE_LIMIT - 1, limit: FREE_LIMIT };
  }
  
  record.count++;
  if (record.count > FREE_LIMIT) {
    return { allowed: false, remaining: 0, limit: FREE_LIMIT };
  }
  
  return { allowed: true, remaining: FREE_LIMIT - record.count, limit: FREE_LIMIT };
}

export function rateLimit(req, res) {
  const apiKey = req.headers['x-api-key'];
  
  // API key holders bypass rate limit (validate against DB in production)
  if (apiKey) {
    res.setHeader('X-RateLimit-Plan', 'authenticated');
    return true;
  }
  
  const ip = getClientIP(req);
  const result = checkRateLimit(ip);
  
  res.setHeader('X-RateLimit-Limit', result.limit);
  res.setHeader('X-RateLimit-Remaining', result.remaining);
  
  if (!result.allowed) {
    res.status(429).json({
      error: 'Rate limit exceeded',
      message: `Free tier: ${FREE_LIMIT} requests/day. Upgrade for more: https://devtools-api.lemonsqueezy.com`,
      upgrade: {
        pro: '$4.99/month — 10,000 requests/day',
        business: '$19.99/month — unlimited'
      }
    });
    return false;
  }
  
  return true;
}
