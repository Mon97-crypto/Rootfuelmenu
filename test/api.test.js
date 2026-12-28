import assert from 'node:assert/strict';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

process.env.RF_LOCAL_STORE = await mkdtemp(join(tmpdir(), 'rf-'));
process.env.ADMIN_PASSWORD = 'correct-horse';
const pub = await import('../api/menu.js');
const session = await import('../api/admin/session.js');
const admin = await import('../api/admin/menu.js');
const photo = await import('../api/admin/photo.js');
const { cleanMenu, isPhotoUrl, normalizePhone } = await import('../lib/validate.js');
const { DEFAULT_MENU } = await import('../lib/default-menu.js');

const req = (method, body, cookie = '') =>
  new Request('http://x/', { method, headers: { cookie }, body: body instanceof Uint8Array ? body : body && JSON.stringify(body) });
const login = async () => (await session.POST(req('POST', { password: 'correct-horse' }))).headers.get('set-cookie').split(';')[0];
const live = async () => (await pub.GET()).json();

test('the starting menu is complete and valid', () => {
  const m = cleanMenu(DEFAULT_MENU);
  assert.equal(m.sections.flatMap((s) => s.items).length, 136);
  assert.deepEqual(m, DEFAULT_MENU);
});

test('admin routes refuse missing, forged and expired sessions', async () => {
  const good = await login();
  const old = `rf_admin=${Date.now() - 1}.${good.split('.')[1]}`;
  const extended = `rf_admin=${Date.now() + 9e9}.${good.split('.')[1]}`;
  for (const c of ['', 'rf_admin=', 'rf_admin=1.x', old, extended]) {
    assert.equal((await admin.GET(req('GET', undefined, c))).status, 401);
    assert.equal((await admin.PUT(req('PUT', {}, c))).status, 401);
    assert.equal((await photo.POST(req('POST', {}, c))).status, 401);
  }
  assert.equal((await session.POST(req('POST', { password: 'wrong' }))).status, 401);
});

test('no password, or a short one, means nobody can log in', async () => {
  for (const pw of ['', 'short']) {
    process.env.ADMIN_PASSWORD = pw;
    assert.equal((await session.POST(req('POST', { password: pw }))).status, 503);
  }
  process.env.ADMIN_PASSWORD = 'correct-horse';
});

test('saves price, phone, added and removed items; refuses stale and invalid saves', async () => {
  const cookie = await login();
  const { rev, ...menu } = await live();
  menu.phone = '98765 43210';
  menu.sections[0].items[0].pr = 285;
  menu.sections[0].items.pop();
  menu.sections[1].items.push({ id: 'item-new', n: 'Mango bowl', pr: 199, d: 'v' });
  assert.equal((await admin.PUT(req('PUT', { ...menu, rev }, cookie))).status, 200);
  const now = await live();
  assert.equal(now.phone, '+919876543210');
  assert.equal(now.sections[0].items[0].pr, 285);
  assert.equal(now.sections[0].items.length, 3);
  assert.equal(now.sections[1].items.at(-1).n, 'Mango bowl');
  assert.equal((await admin.PUT(req('PUT', { ...menu, rev }, cookie))).status, 409);
  for (const pr of [0, -5, 1.5, '20', null]) {
    menu.sections[0].items[0].pr = pr;
    assert.equal((await admin.PUT(req('PUT', { ...menu, rev: now.rev }, cookie))).status, 400);
  }
});

test('two saves at the same moment: one wins, one is told', async () => {
  const cookie = await login();
  const m = await live();
  const s = await Promise.all([1, 2].map(() => admin.PUT(req('PUT', m, cookie)).then((r) => r.status)));
  assert.deepEqual(s.sort(), [200, 409]);
});

test('photos: images only', async () => {
  const cookie = await login();
  assert.equal((await photo.POST(req('POST', new TextEncoder().encode('<svg onload=x>'), cookie))).status, 400);
  assert.equal((await photo.POST(req('POST', new Uint8Array([255, 216, 255, 0]), cookie))).status, 200);
  assert.ok(isPhotoUrl('https://abc.public.blob.vercel-storage.com/photos/a.jpg'));
  for (const u of ['https://evil.com/a.jpg', 'javascript:alert(1)', 'https://public.blob.vercel-storage.com.evil.com/a']) assert.ok(!isPhotoUrl(u));
});

test('phone numbers', () => {
  for (const v of ['8147434443', '08147434443', '+91 81474 34443', '91-81474-34443']) assert.equal(normalizePhone(v), '+918147434443');
  assert.equal(normalizePhone('+44 20 7946 0958'), '+442079460958');
  for (const v of ['', '12345', '+91 814743444', 'call me', null]) assert.equal(normalizePhone(v), null);
});

test('the QR address is the main site, whatever address the admin page was opened on', async () => {
  const cookie = await login();
  const url = async () => (await (await admin.GET(req('GET', undefined, cookie))).json()).siteUrl;
  assert.equal(await url(), 'http://x/');
  process.env.VERCEL_PROJECT_PRODUCTION_URL = 'menu.example.com';
  assert.equal(await url(), 'https://menu.example.com/');
  delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
});
