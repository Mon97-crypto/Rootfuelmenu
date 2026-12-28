import { createHash, createHmac, scryptSync, timingSafeEqual } from 'node:crypto';

const COOKIE = 'rf_admin';
const DAYS = 7;
const MIN_LENGTH = 10;

const password = () => process.env.ADMIN_PASSWORD || '';
export const passwordReady = () => password().length >= MIN_LENGTH;

const sha = (s) => createHash('sha256').update(String(s)).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));

// The signing key comes from the password, so changing the password signs everyone out.
let cached = { pw: null, key: null };
const key = () => {
  if (cached.pw !== password()) cached = { pw: password(), key: scryptSync(password(), 'root-fuel-admin-session', 32) };
  return cached.key;
};
const sign = (exp) => createHmac('sha256', key()).update(`admin.${exp}`).digest('base64url');

const cookie = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${process.env.VERCEL ? '; Secure' : ''}`;

export const checkPassword = (attempt) => passwordReady() && same(attempt, password());

export const sessionCookie = (now = Date.now()) => {
  const exp = now + DAYS * 864e5;
  return cookie(`${exp}.${sign(exp)}`, DAYS * 86400);
};
export const clearCookie = () => cookie('', 0);

export const isAdmin = (request, now = Date.now()) => {
  if (!passwordReady()) return false;
  const raw = (request.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(COOKIE + '='));
  if (!raw) return false;
  const [exp, sig] = raw.slice(COOKIE.length + 1).split('.');
  return /^\d+$/.test(exp) && Number(exp) > now && !!sig && same(sig, sign(exp));
};
