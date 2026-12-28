// Rebuilds a menu sent by the admin page from known fields only. Throws a readable message on bad input.
const DIETS = ['v', 'e', 'n'];
const LAYERS = ['Signature', 'Protein', 'Meals', 'Light', 'Morning', 'Sip'];

export class InvalidMenu extends Error {}
const bad = (msg) => { throw new InvalidMenu(msg); };

const text = (v, max, label) => {
  const s = v == null ? '' : typeof v === 'string' ? v.trim() : bad(`${label} must be text.`);
  return s.length > max ? bad(`${label} is too long (${max} characters at most).`) : s;
};
const number = (v, max, label) => {
  if (v == null || v === '') return undefined;
  return typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? v : bad(`${label} must be a number from 0 to ${max}.`);
};
const id = (v) => (typeof v === 'string' && /^[a-z0-9-]{1,60}$/i.test(v) ? v : bad('An item has an invalid id.'));

export const isPhotoUrl = (v) => {
  try {
    const u = new URL(v);
    return u.protocol === 'https:' && !u.username && !u.port && u.hostname.endsWith('.public.blob.vercel-storage.com');
  } catch { return false; }
};
const localPhoto = (v) => !process.env.VERCEL && /^\/local-photos\/[\w.-]+$/.test(v);
const photo = (v, name) => {
  if (v == null || v === '') return undefined;
  if (typeof v === 'string' && (/^[\w-]{1,60}$/.test(v) || isPhotoUrl(v) || localPhoto(v))) return v;
  return bad(`The photo for “${name}” is not valid. Upload it again.`);
};

// "81474 34443", "08147434443" and "+91 81474 34443" all become "+918147434443".
export const normalizePhone = (v) => {
  const s = String(v ?? '').trim();
  const digits = s.replace(/\D/g, '');
  if (/[^\d\s()+.-]/.test(s)) return null;
  if (s.startsWith('+')) {
    if (digits.startsWith('91')) return digits.length === 12 ? '+' + digits : null;
    return /^[1-9]\d{7,14}$/.test(digits) ? '+' + digits : null;
  }
  if (digits.length === 10 && digits[0] !== '0') return '+91' + digits;
  if (digits.length === 11 && digits[0] === '0') return '+91' + digits.slice(1);
  if (digits.length === 12 && digits.startsWith('91')) return '+' + digits;
  return null;
};

export const cleanMenu = (input) => {
  if (!input || typeof input !== 'object' || !Array.isArray(input.sections)) bad('The menu is missing.');
  const phone = normalizePhone(input.phone) || bad('Enter a valid phone number, for example 81474 34443.');
  if (!input.sections.length || input.sections.length > 60) bad('The menu needs between 1 and 60 sections.');
  const seen = new Set();
  const unique = (v) => { if (seen.has(v)) bad(`The id ${v} is used twice.`); seen.add(v); return v; };

  const sections = input.sections.map((s) => {
    const name = text(s?.name, 80, 'A section name') || bad('Every section needs a name.');
    if (!LAYERS.includes(s.layer)) bad(`The section “${name}” is in an unknown group.`);
    if (!Array.isArray(s.items) || s.items.length > 200) bad(`The section “${name}” has too many items.`);
    const items = s.items.map((it) => {
      const n = text(it?.n, 100, 'An item name') || bad(`An item in “${name}” has no name.`);
      if (!Number.isInteger(it.pr) || it.pr < 1 || it.pr > 100000) bad(`Give “${n}” a price in whole rupees, ₹1 or more.`);
      if (!DIETS.includes(it.d)) bad(`Choose veg, egg or non-veg for “${n}”.`);
      const out = {
        id: unique(id(it.id)), n, pr: it.pr, d: it.d,
        k: number(it.k, 5000, `Calories for “${n}”`),
        p: number(it.p, 500, `Protein for “${n}”`),
        c: number(it.c, 1000, `Carbs for “${n}”`),
        x: text(it.x, 300, `The description of “${n}”`) || undefined,
        img: photo(it.img, n),
        sig: it.sig ? 1 : undefined,
      };
      return JSON.parse(JSON.stringify(out));
    });
    const note = text(s.note, 80, `The note on “${name}”`);
    return { id: unique('section-' + id(s.id)).slice(8), layer: s.layer, name, ...(note && { note }), items };
  });
  return { phone, sections };
};
