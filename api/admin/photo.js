import { isAdmin } from '../../lib/auth.js';
import { fail, json } from '../../lib/http.js';
import { storageReady, writePhoto } from '../../lib/store.js';

const MAX = 4 * 1024 * 1024;

const kind = (b) => {
  const ascii = (from, to) => String.fromCharCode(...b.subarray(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ['jpg', 'image/jpeg'];
  if (b[0] === 0x89 && ascii(1, 4) === 'PNG') return ['png', 'image/png'];
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return ['webp', 'image/webp'];
  return null;
};

export async function POST(request) {
  if (!isAdmin(request)) return fail(401, 'Please log in.');
  if (!storageReady()) return fail(503, 'Connect a Vercel Blob store to this project, then redeploy.');
  if (Number(request.headers.get('content-length')) > MAX) return fail(413, 'That photo is too large.');
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX) return fail(413, 'That photo is too large.');
  const type = kind(bytes);
  if (!type) return fail(400, 'Use a JPG, PNG or WebP photo.');
  try {
    return json({ url: await writePhoto(Buffer.from(bytes), ...type) });
  } catch (err) {
    console.error(err);
    return fail(503, 'The upload failed. Check that the Blob store is connected and set to Public access.');
  }
}
