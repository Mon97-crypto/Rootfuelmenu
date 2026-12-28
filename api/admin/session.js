import { checkPassword, clearCookie, isAdmin, passwordReady, sessionCookie } from '../../lib/auth.js';
import { fail, json } from '../../lib/http.js';

export const GET = (request) => json({ admin: isAdmin(request), passwordReady: passwordReady() });

export async function POST(request) {
  if (!passwordReady()) return fail(503, 'Set ADMIN_PASSWORD (10 characters or more) in Vercel, then redeploy.');
  const body = await request.json().catch(() => null);
  if (typeof body?.password !== 'string' || !checkPassword(body.password)) {
    await new Promise((r) => setTimeout(r, 1000)); // slows down guessing
    return fail(401, 'That password is not right.');
  }
  return json({ admin: true }, 200, { 'Set-Cookie': sessionCookie() });
}

export const DELETE = () => json({ admin: false }, 200, { 'Set-Cookie': clearCookie() });
