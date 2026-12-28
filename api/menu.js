import { readMenu } from '../lib/store.js';
import { fail, json } from '../lib/http.js';

// Cached at the edge and purged on every save. If a purge is ever missed, the copy still expires in 10 minutes.
export async function GET() {
  try {
    return json(await readMenu(), 200, {
      'Cache-Control': 'public, max-age=0, must-revalidate',
      'Vercel-CDN-Cache-Control': 'max-age=600',
      'Vercel-Cache-Tag': 'menu',
    });
  } catch (err) {
    console.error(err);
    return fail(503, 'The menu could not be loaded.');
  }
}
