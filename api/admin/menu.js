import { dangerouslyDeleteByTag } from '@vercel/functions';
import { isAdmin } from '../../lib/auth.js';
import { fail, json } from '../../lib/http.js';
import { Conflict, readMenu, storageReady, writeMenu } from '../../lib/store.js';
import { cleanMenu, InvalidMenu } from '../../lib/validate.js';

// The address printed in QR codes: always the project's main one, never a preview or one-off deployment link.
const siteUrl = (request) => {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return host ? `https://${host}/` : new URL('/', request.url).href;
};

export async function GET(request) {
  if (!isAdmin(request)) return fail(401, 'Please log in.');
  try {
    return json({ menu: await readMenu(), storageReady: storageReady(), siteUrl: siteUrl(request) });
  } catch (err) {
    console.error(err);
    return fail(503, 'The saved menu could not be read. Try again in a minute.');
  }
}

export async function PUT(request) {
  if (!isAdmin(request)) return fail(401, 'Please log in.');
  if (!storageReady()) return fail(503, 'Connect a Vercel Blob store to this project, then redeploy.');
  const body = await request.json().catch(() => null);
  try {
    if (!Number.isInteger(body?.rev) || body.rev < 0) throw new InvalidMenu('Reload the page and try again.');
    const menu = await writeMenu(cleanMenu(body), body.rev);
    await dangerouslyDeleteByTag('menu').catch((e) => console.error('Cache purge failed', e));
    return json({ menu });
  } catch (err) {
    if (err instanceof InvalidMenu) return fail(400, err.message);
    if (err instanceof Conflict) return fail(409, 'Someone else saved the menu after you opened it.');
    console.error(err);
    return fail(503, 'Saving failed. Check that the Blob store is connected and set to Public access.');
  }
}
