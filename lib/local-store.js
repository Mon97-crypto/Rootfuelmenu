// File-based stand-in for Vercel Blob, used only by `npm run dev` and the tests.
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';

export const localDriver = (dir) => ({
  list: async () => (await readdir(join(dir, 'menu')).catch(() => [])).map((f) => ({ pathname: `menu/${f}` })),
  read: async (b) => JSON.parse(await readFile(join(dir, b.pathname), 'utf8')),
  write: async (name, body) => {
    await mkdir(dirname(join(dir, name)), { recursive: true });
    await writeFile(join(dir, name), body, { flag: 'wx' });
    return { url: `/local-photos/${basename(name)}` };
  },
  remove: (blobs) => Promise.all(blobs.map((b) => rm(join(dir, b.pathname)))),
});
