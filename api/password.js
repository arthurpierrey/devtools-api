import crypto from 'crypto';
import { rateLimit } from './_middleware.js';

export default function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!rateLimit(req, res)) return;

  const length = Math.min(Math.max(parseInt(req.query.length) || 16, 8), 128);
  const count = Math.min(Math.max(parseInt(req.query.count) || 1, 1), 50);
  const uppercase = req.query.uppercase !== 'false';
  const lowercase = req.query.lowercase !== 'false';
  const numbers = req.query.numbers !== 'false';
  const symbols = req.query.symbols !== 'false';

  let charset = '';
  if (uppercase) charset += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (lowercase) charset += 'abcdefghijklmnopqrstuvwxyz';
  if (numbers) charset += '0123456789';
  if (symbols) charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';

  if (!charset) charset = 'abcdefghijklmnopqrstuvwxyz0123456789';

  function generate(len) {
    const bytes = crypto.randomBytes(len);
    let pw = '';
    for (let i = 0; i < len; i++) {
      pw += charset[bytes[i] % charset.length];
    }
    return pw;
  }

  // Calculate entropy
  const entropy = Math.round(length * Math.log2(charset.length));

  const passwords = [];
  for (let i = 0; i < count; i++) {
    passwords.push(generate(length));
  }

  res.status(200).json({
    count: passwords.length,
    length,
    entropy: `${entropy} bits`,
    charset: { uppercase, lowercase, numbers, symbols, size: charset.length },
    passwords: count === 1 ? undefined : passwords,
    password: count === 1 ? passwords[0] : undefined,
  });
}
