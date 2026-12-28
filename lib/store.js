// Every save writes a new file, menu/00000012.json. Public blobs are cached by Vercel's CDN, so overwriting
// one file could keep serving old prices; a new name never does. It also means two people saving at once
// cannot overwrite each other: the second write to the same number is refused.
import { DEFAULT_MENU } from './default-menu.js';

const KEEP = 30;
const path = (rev) => `menu/${String(rev).padStart(8, '0')}.json`;
const revOf = (pathname) => Number(/menu\/(\d+)\.json$/.exec(pathname)?.[1] || 0);

export class Conflict extends Error {}

const local = () => !process.env.VERCEL && process.env.RF_LOCAL_STORE;
export const storageReady = () => !!(local() || process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);

const blobDriver = async () => {
  const blob = await import('@vercel/blob');
  return {
    list: async () => (await blob.list({ prefix: 'menu/', limit: 1000 })).blobs,
    read: async (b) => {
      const res = await fetch(b.url);
      if (!res.ok) throw new Error(`Reading ${b.pathname} failed with ${res.status}`);
      return res.json();
    },
    write: (name, body, type) =>
      blob.put(name, body, { access: 'public', contentType: type, addRandomSuffix: false, allowOverwrite: false }),
    remove: (blobs) => blob.del(blobs.map((b) => b.url)),
  };
};
const driver = async () => (local() ? (await import('./local-store.js')).localDriver(process.env.RF_LOCAL_STORE) : blobDriver());

const newestFirst = (blobs) => blobs.filter((b) => revOf(b.pathname)).sort((a, b) => revOf(b.pathname) - revOf(a.pathname));

export const readMenu = async () => {
  if (!storageReady()) return { rev: 0, ...DEFAULT_MENU };
  const d = await driver();
  const [latest] = newestFirst(await d.list());
  if (!latest) return { rev: 0, ...DEFAULT_MENU };
  return { ...(await d.read(latest)), rev: revOf(latest.pathname) };
};

export const writeMenu = async (menu, baseRev) => {
  const d = await driver();
  const saved = newestFirst(await d.list());
  if ((saved.length ? revOf(saved[0].pathname) : 0) !== baseRev) throw new Conflict();
  const rev = baseRev + 1;
  try {
    await d.write(path(rev), JSON.stringify(menu), 'application/json');
  } catch (err) {
    // Refused because someone else just wrote this number? Then it is a conflict, not a failure.
    const now = newestFirst(await d.list().catch(() => []));
    if (now.length && revOf(now[0].pathname) >= rev) throw new Conflict();
    throw err;
  }
  const old = saved.slice(KEEP - 1);
  if (old.length) await d.remove(old).catch((e) => console.error('Could not tidy old menus', e));
  return { ...menu, rev };
};

export const writePhoto = async (bytes, ext, type) => {
  const d = await driver();
  return (await d.write(`photos/${crypto.randomUUID()}.${ext}`, bytes, type)).url;
};
