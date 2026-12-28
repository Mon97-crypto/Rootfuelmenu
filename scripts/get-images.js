// Copies the menu photos from the existing site into public/img. Usage: npm run images [-- https://site]
import { access, readFile, writeFile } from 'node:fs/promises';

const site = (process.argv[2] || 'https://root-fuel-digital-menu.vercel.app').replace(/\/$/, '');
const names = (await readFile(new URL('./images.txt', import.meta.url), 'utf8')).trim().split('\n');
const failed = [];
let got = 0;
const one = async (name) => {
  const out = new URL(`../public/img/${name}.webp`, import.meta.url);
  if (await access(out).then(() => true, () => false)) return;
  try {
    const res = await fetch(`${site}/img/${name}.webp`);
    const data = Buffer.from(await res.arrayBuffer());
    if (!res.ok || data.toString('latin1', 8, 12) !== 'WEBP') throw new Error(`HTTP ${res.status}, not a WebP image`);
    await writeFile(out, data);
    got++;
  } catch (err) { failed.push(`${name}: ${err.message}`); }
};
while (names.length) await Promise.all(names.splice(0, 8).map(one));
console.log(`Downloaded ${got} photos.`);
if (failed.length) { console.error(`${failed.length} failed:\n${failed.join('\n')}`); process.exitCode = 1; }
