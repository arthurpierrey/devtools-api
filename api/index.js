export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.status(200).json({
    name: 'DevTools API',
    version: '1.0.0',
    description: 'Developer utility APIs — JSON, Hash, UUID, QR Code, Password generation',
    documentation: 'https://devtools-api.vercel.app/',
    endpoints: {
      '/api/hash': { method: 'POST', description: 'Generate MD5, SHA-1, SHA-256, SHA-512 hashes', params: { text: 'string', algorithm: 'md5|sha1|sha256|sha512 (default: sha256)' } },
      '/api/uuid': { method: 'GET', description: 'Generate UUID v4', params: { count: 'number 1-100 (default: 1)', version: 'v4' } },
      '/api/password': { method: 'GET', description: 'Generate secure passwords', params: { length: 'number 8-128 (default: 16)', uppercase: 'bool', lowercase: 'bool', numbers: 'bool', symbols: 'bool', count: 'number 1-50' } },
      '/api/json/format': { method: 'POST', description: 'Format/validate/minify JSON', params: { json: 'string', indent: 'number (default: 2)', minify: 'bool' } },
      '/api/json/validate': { method: 'POST', description: 'Validate JSON and return errors', params: { json: 'string' } },
      '/api/base64/encode': { method: 'POST', description: 'Encode text to Base64', params: { text: 'string' } },
      '/api/base64/decode': { method: 'POST', description: 'Decode Base64 to text', params: { encoded: 'string' } },
      '/api/urlencode': { method: 'POST', description: 'URL encode/decode', params: { text: 'string', decode: 'bool' } },
    },
    pricing: {
      free: '100 requests/day — no API key needed',
      pro: '$4.99/month — 10,000 requests/day',
      business: '$19.99/month — unlimited requests',
      link: 'https://devtools-api.lemonsqueezy.com'
    },
    rateLimit: {
      free: '100 requests/day per IP',
      authenticated: 'Based on plan'
    }
  });
}
