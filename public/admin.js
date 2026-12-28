const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const DIET = { v: 'Vegetarian', e: 'Contains egg', n: 'Non-veg' };
const copy = (o) => JSON.parse(JSON.stringify(o));
const photoSrc = (img) => (img.includes('/') ? img : `/img/${img}.webp`);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

let saved = null; // the menu as it is live
let draft = null; // the menu with edits; prices may briefly hold unparsed text
let removed = new Set();
let message = ''; // result of the last save, shown in the save bar
let messageBad = false;
let saving = false;

class ApiError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const api = async (path, method = 'GET', body) => {
  const raw = body instanceof Blob;
  let res;
  try {
    res = await fetch(path, { method, body: raw ? body : body && JSON.stringify(body), headers: body && !raw ? { 'Content-Type': 'application/json' } : {} });
  } catch { throw new ApiError(0, 'No connection. Check your internet and try again.'); }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data.error || 'Something went wrong. Try again.');
  return data;
};

/* ---------- reading and comparing ---------- */
// Same rules as the server's normalizePhone, which has the final say.
const phoneOf = (v) => {
  const s = String(v).trim(), d = s.replace(/\D/g, '');
  if (/[^\d\s()+.-]/.test(s)) return null;
  if (s.startsWith('+')) return d.startsWith('91') ? (d.length === 12 ? '+' + d : null) : /^[1-9]\d{7,14}$/.test(d) ? '+' + d : null;
  if (d.length === 10 && d[0] !== '0') return '+91' + d;
  if (d.length === 11 && d[0] === '0') return '+91' + d.slice(1);
  return d.length === 12 && d.startsWith('91') ? '+' + d : null;
};
const priceOf = (v) => { const s = String(v).trim(); return /^\d{1,6}$/.test(s) && +s >= 1 && +s <= 100000 ? +s : null; };
const itemsOf = (menu) => new Map(menu.sections.flatMap((s) => s.items.map((it) => [it.id, { it, sec: s.id }])));
const sameItem = (a, b) => a.sec === b.sec && ['n', 'd', 'k', 'p', 'c', 'x', 'img'].every((k) => (a.it[k] ?? '') === (b.it[k] ?? '')) && String(a.it.pr) === String(b.it.pr);

const changes = () => {
  if (!draft) return 0;
  const before = itemsOf(saved);
  let n = (phoneOf(draft.phone) ?? draft.phone) === saved.phone ? 0 : 1;
  for (const [id, now] of itemsOf(draft)) {
    const old = before.get(id);
    if (removed.has(id)) n += old ? 1 : 0;
    else if (!old || !sameItem(old, now)) n++;
  }
  draft.sections.forEach((s) => { const o = saved.sections.find((x) => x.id === s.id); if (o.name !== s.name || (o.note || '') !== (s.note || '')) n++; });
  return n;
};
const badPrices = () => [...itemsOf(draft)].filter(([id, { it }]) => !removed.has(id) && priceOf(it.pr) === null);

/* ---------- drawing ---------- */
const thumb = (it) => (it.img ? `<img class="th" src="${esc(photoSrc(it.img))}" alt="" loading="lazy">` : '<span class="th"></span>');
const itemRow = (it, sec, before) => {
  const old = before.get(it.id);
  if (removed.has(it.id)) {
    return `<li class="it gone" data-id="${esc(it.id)}">${thumb(it)}<div class="nm"><span class="dot ${it.d}"></span><span><b>${esc(it.n)}</b><span class="tag">Will be removed when you save</span></span></div><button class="btn quiet" data-do="undo">Undo</button></li>`;
  }
  const priceBad = priceOf(it.pr) === null;
  const changed = !old ? 'New' : !sameItem(old, { it, sec: sec.id }) ? 'Changed' : '';
  return `<li class="it" data-id="${esc(it.id)}">${thumb(it)}<div class="nm"><span class="dot ${it.d}" title="${DIET[it.d]}"></span><span><b>${esc(it.n)}</b><span class="tag">${changed}</span></span></div>
    <label class="price">₹<input data-price inputmode="numeric" maxlength="6" value="${esc(it.pr)}" aria-label="Price of ${esc(it.n)}" aria-invalid="${priceBad}" class="${old && String(old.it.pr) !== String(it.pr) ? 'chg' : ''}"></label>
    <button class="btn quiet" data-do="edit" aria-label="Edit ${esc(it.n)}">Edit</button><button class="btn quiet" data-do="remove" aria-label="Remove ${esc(it.n)}">Remove</button></li>`;
};
const drawList = () => {
  const q = $('find').value.trim().toLowerCase(), only = $('jump').value, before = itemsOf(saved);
  const html = draft.sections.map((s) => {
    if (only && s.id !== only) return '';
    const items = s.items.filter((it) => !q || `${it.n} ${it.x || ''} ${s.name}`.toLowerCase().includes(q));
    if (q && !items.length) return '';
    return `<div class="sec" data-sec="${esc(s.id)}"><div class="sh"><div><h3>${esc(s.name)}</h3>${s.note ? `<small>${esc(s.note)}</small>` : ''}</div><button class="btn quiet" data-do="heading" aria-label="Edit heading of ${esc(s.name)}">Edit heading</button><button class="btn quiet" data-do="add" aria-label="Add item to ${esc(s.name)}">Add item</button></div><ul>${items.map((it) => itemRow(it, s, before)).join('')}</ul></div>`;
  }).join('');
  $('sections').innerHTML = html;
  $('none').hidden = !!html;
};
const drawSectionOptions = () => {
  const opts = draft.sections.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`).join('');
  const keep = $('jump').value;
  $('jump').innerHTML = `<option value="">All sections</option>${opts}`;
  $('jump').value = keep;
  $('fSection').innerHTML = opts;
};
const drawSaveBar = () => {
  const n = changes(), bar = $('save');
  bar.hidden = !n && !message;
  $('saveText').textContent = saving ? 'Saving…' : message || plural(n, 'unsaved change');
  bar.classList.toggle('bad', messageBad);
  $('discard').hidden = $('saveBtn').hidden = !n;
  $('discard').disabled = $('saveBtn').disabled = saving;
};
const drawPhone = () => {
  const p = phoneOf(draft.phone);
  $('phoneErr').textContent = p ? '' : 'Enter a valid number, for example 81474 34443. Add + and the country code if it is not Indian.';
  $('phone').setAttribute('aria-invalid', !p);
  $('waTest').hidden = !p;
  if (p) $('waTest').href = `https://wa.me/${p.slice(1)}?text=${encodeURIComponent('Test order from the Root Fuel menu')}`;
};
const drawAll = () => { drawSectionOptions(); drawList(); drawPhone(); drawSaveBar(); };
const edited = () => { message = ''; messageBad = false; drawSaveBar(); };
const startFrom = (menu) => {
  saved = menu; draft = copy(menu); removed = new Set();
  $('phone').value = menu.phone.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2');
  drawAll();
};

/* ---------- login ---------- */
const showLogin = (note) => {
  $('loading').hidden = true; $('editor').hidden = true; $('save').hidden = true; $('logout').hidden = true; $('login').hidden = false;
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  if (note) $('loginNote').textContent = note;
  $('pw').focus();
};
const openEditor = async () => {
  // After an expired session the draft is still here, so carry on with it.
  if (!draft) {
    const data = await api('/api/admin/menu');
    $('storageWarn').hidden = data.storageReady;
    message = ''; startFrom(data.menu);
    siteUrl = data.siteUrl; $('qrUrl').href = siteUrl; $('qrUrl').textContent = siteUrl.replace(/^https?:\/\/|\/$/g, '');
    RFPrint.qrCard($('qr'), siteUrl);
  } else drawAll();
  $('loading').hidden = true; $('login').hidden = true; $('editor').hidden = false; $('logout').hidden = false;
};
$('login').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector('button');
  btn.disabled = true; $('loginErr').textContent = '';
  try {
    await api('/api/admin/session', 'POST', { password: $('pw').value });
    $('pw').value = '';
    await openEditor();
  } catch (err) { $('loginErr').textContent = err.message; }
  btn.disabled = false;
});
$('logout').addEventListener('click', async () => {
  if (changes() && !confirm('Log out and lose your unsaved changes?')) return;
  try { await api('/api/admin/session', 'DELETE'); } catch (err) { message = err.message; messageBad = true; return drawSaveBar(); }
  draft = saved = null; message = '';
  showLogin('You are logged out.');
});

/* ---------- editing ---------- */
$('phone').addEventListener('input', (e) => { draft.phone = e.target.value; drawPhone(); edited(); });
$('find').addEventListener('input', drawList);
$('jump').addEventListener('change', drawList);
document.addEventListener('error', (e) => { if (e.target.classList?.contains('th')) e.target.replaceWith(Object.assign(document.createElement('span'), { className: 'th' })); }, true);

const findItem = (id) => { for (const sec of draft.sections) { const it = sec.items.find((i) => i.id === id); if (it) return { sec, it }; } return null; };
$('sections').addEventListener('input', (e) => {
  if (!e.target.matches('[data-price]')) return;
  const row = e.target.closest('.it'), { it, sec } = findItem(row.dataset.id), v = priceOf(e.target.value);
  it.pr = v ?? e.target.value;
  const old = itemsOf(saved).get(it.id);
  e.target.setAttribute('aria-invalid', v === null);
  e.target.classList.toggle('chg', !!old && old.it.pr !== it.pr);
  row.querySelector('.tag').textContent = v === null ? 'Enter a price in whole rupees' : !old ? 'New' : sameItem(old, { it, sec: sec.id }) ? '' : 'Changed';
  edited();
});
$('sections').addEventListener('click', (e) => {
  const act = e.target.closest('[data-do]')?.dataset.do;
  if (!act) return;
  const secId = e.target.closest('.sec').dataset.sec, id = e.target.closest('.it')?.dataset.id;
  if (act === 'add') return openItem(null, secId);
  if (act === 'edit') return openItem(id, secId);
  if (act === 'heading') return openHeading(secId);
  if (act === 'undo') removed.delete(id);
  if (act === 'remove') {
    if (itemsOf(saved).has(id)) removed.add(id);
    else { if (!confirm('Remove this new item?')) return; const { sec, it } = findItem(id); sec.items.splice(sec.items.indexOf(it), 1); }
  }
  drawList(); edited();
  document.querySelector(`[data-id="${CSS.escape(id)}"] [data-do]`)?.focus();
});
$('addTop').addEventListener('click', () => openItem(null, $('jump').value || draft.sections[0].id));
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));

/* ---------- item dialog ---------- */
let editing = null, photo, newFile = null, previewUrl = null;
const showPhoto = () => {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = newFile ? URL.createObjectURL(newFile) : null;
  const src = previewUrl || (photo && photoSrc(photo));
  $('fPreview').hidden = $('fNoPhoto').hidden = !src;
  if (src) $('fPreview').src = src; else $('fPreview').removeAttribute('src');
};
const openItem = (id, secId) => {
  editing = id;
  const it = id ? findItem(id).it : { n: '', pr: '', d: 'v' };
  $('itemTitle').textContent = id ? 'Edit item' : 'Add item';
  $('itemOk').textContent = id ? 'Update item' : 'Add item';
  $('fName').value = it.n; $('fPrice').value = it.pr; $('fSection').value = secId; $('fDesc').value = it.x || '';
  $('fK').value = it.k ?? ''; $('fP').value = it.p ?? ''; $('fC').value = it.c ?? '';
  $('itemForm').elements.diet.value = it.d;
  $('fPhoto').value = ''; $('itemErr').textContent = '';
  photo = it.img; newFile = null; showPhoto();
  $('itemDlg').showModal();
};
$('fPhoto').addEventListener('change', (e) => { newFile = e.target.files[0] || null; showPhoto(); });
$('fNoPhoto').addEventListener('click', () => { photo = undefined; newFile = null; $('fPhoto').value = ''; showPhoto(); });

// Phone photos are several MB. Crop to a square of at most 900 px before uploading.
const shrink = async (file) => {
  const bmp = await createImageBitmap(file).catch(() => { throw new Error('That photo could not be opened. Use a JPG, PNG or WebP.'); });
  const side = Math.min(bmp.width, bmp.height), out = Math.min(900, side), c = document.createElement('canvas');
  c.width = c.height = out;
  const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, out, out);
  g.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, out, out);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('That photo could not be prepared.'))), 'image/jpeg', 0.84));
};
const optional = (id, max, label) => {
  const s = $(id).value.trim();
  if (!s) return undefined;
  if (!/^\d+(\.\d+)?$/.test(s) || +s > max) throw new Error(`${label} must be a number from 0 to ${max}.`);
  return +s;
};
let busy = false;
$('itemDlg').addEventListener('cancel', (e) => { if (busy) e.preventDefault(); });
$('itemForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  if (busy) return;
  busy = true;
  const buttons = [...$('itemForm').querySelectorAll('button')], label = $('itemOk').textContent;
  buttons.forEach((b) => { b.disabled = true; });
  $('itemErr').textContent = '';
  try {
    const n = $('fName').value.trim(), pr = priceOf($('fPrice').value);
    if (!n) throw new Error('Enter a name.');
    if (pr === null) throw new Error('Enter a price in whole rupees, ₹1 or more.');
    const fields = {
      n, pr, d: $('itemForm').elements.diet.value, x: $('fDesc').value.trim() || undefined,
      k: optional('fK', 5000, 'Calories'), p: optional('fP', 500, 'Protein'), c: optional('fC', 1000, 'Carbs'),
    };
    if (newFile) {
      $('itemOk').textContent = 'Uploading photo…';
      photo = (await api('/api/admin/photo', 'POST', await shrink(newFile))).url;
      newFile = null;
    }
    fields.img = photo;
    const target = draft.sections.find((s) => s.id === $('fSection').value);
    if (editing) {
      const { sec, it } = findItem(editing);
      Object.assign(it, fields);
      if (sec !== target) { sec.items.splice(sec.items.indexOf(it), 1); target.items.push(it); }
    } else target.items.push({ id: `item-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`, ...fields });
    $('itemDlg').close();
    drawList(); edited();
  } catch (err) {
    if (err.status === 401) showLogin('Your login expired. Log in again; your unsaved changes are kept.');
    else $('itemErr').textContent = err.message;
  }
  busy = false; $('itemOk').textContent = label;
  buttons.forEach((b) => { b.disabled = false; });
});

/* ---------- section heading dialog ---------- */
let editingSec = null;
const openHeading = (id) => {
  editingSec = draft.sections.find((s) => s.id === id);
  $('sName').value = editingSec.name; $('sNote').value = editingSec.note || ''; $('secErr').textContent = '';
  $('secDlg').showModal();
};
$('secForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!$('sName').value.trim()) { $('secErr').textContent = 'Enter a name.'; return; }
  editingSec.name = $('sName').value.trim(); editingSec.note = $('sNote').value.trim();
  $('secDlg').close(); drawSectionOptions(); drawList(); edited();
});

/* ---------- PDF and QR ---------- */
let siteUrl = '';
const download = (blob, name) => {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
document.querySelectorAll('[data-pdf]').forEach((btn) => btn.addEventListener('click', async () => {
  const buttons = document.querySelectorAll('[data-pdf]'), size = btn.dataset.pdf;
  buttons.forEach((b) => { b.disabled = true; });
  $('printMsg').textContent = `Making the ${size.toUpperCase()} PDF…`;
  try {
    // Read the menu again so the PDF is right even if it was saved from another device.
    const { menu } = await api('/api/admin/menu');
    const { blob, pages, missing } = await RFPrint.menuPdf(menu, size, siteUrl);
    download(blob, `root-fuel-menu-${size.toUpperCase()}-${new Date().toLocaleDateString('en-CA')}.pdf`);
    $('printMsg').textContent = [`${size.toUpperCase()} PDF downloaded, ${plural(pages, 'page')}.`,
      changes() ? 'Your unsaved changes are not in it. Save them, then download again.' : '',
      missing ? `${plural(missing, 'photo')} could not be loaded and ${missing === 1 ? 'was' : 'were'} left out.` : ''].filter(Boolean).join(' ');
  } catch (err) {
    if (err.status === 401) { $('printMsg').textContent = ''; showLogin('Your login expired. Log in again; your unsaved changes are kept.'); }
    else { console.error(err); $('printMsg').textContent = err.status === undefined ? 'The PDF could not be made. Check your connection and try again.' : err.message; }
  }
  buttons.forEach((b) => { b.disabled = false; });
}));
$('qrDl').addEventListener('click', () => $('qr').toBlob((b) => download(b, 'root-fuel-menu-QR.png'), 'image/png'));

/* ---------- saving ---------- */
const say = (msg, bad) => { message = msg; messageBad = !!bad; drawSaveBar(); };
$('discard').addEventListener('click', () => {
  if (!confirm(`Discard ${plural(changes(), 'unsaved change')}?`)) return;
  message = ''; messageBad = false; startFrom(saved);
});
$('saveBtn').addEventListener('click', async () => {
  if (!phoneOf(draft.phone)) { say('Fix the order number first.', true); $('phone').focus(); return; }
  const [badOne] = badPrices();
  if (badOne) {
    say(`Fix the price of ${badOne[1].it.n} first.`, true);
    $('find').value = ''; $('jump').value = ''; drawList();
    document.querySelector(`[data-id="${CSS.escape(badOne[0])}"] [data-price]`).focus();
    return;
  }
  saving = true; say('');
  $('editor').inert = true;
  try {
    const { menu } = await api('/api/admin/menu', 'PUT', {
      rev: saved.rev, phone: draft.phone,
      sections: draft.sections.map((s) => ({ ...s, items: s.items.filter((it) => !removed.has(it.id)) })),
    });
    saving = false; message = 'Saved.'; messageBad = false;
    startFrom(menu);
    // Check what diners actually get rather than assuming the cache was cleared.
    await new Promise((r) => setTimeout(r, 1200));
    const live = await api('/api/menu').catch(() => null);
    if (message === 'Saved.' && !changes()) say(live?.rev >= menu.rev ? 'Saved. Diners see the new menu now.' : 'Saved. Diners will see it within 10 minutes.');
  } catch (err) {
    saving = false;
    if (err.status === 401) showLogin('Your login expired. Log in again; your unsaved changes are kept.');
    else if (err.status === 409) say(`${err.message} Reload this page to get their version, then redo your changes.`, true);
    else say(err.message, true);
  }
  $('editor').inert = false;
});
addEventListener('beforeunload', (e) => { if (draft && changes()) e.preventDefault(); });

(async () => {
  try {
    const s = await api('/api/admin/session');
    if (s.admin) await openEditor();
    else showLogin(s.passwordReady ? '' : 'No admin password is set yet. In Vercel, add an ADMIN_PASSWORD environment variable of at least 10 characters, then redeploy.');
  } catch (err) {
    if (err.status === 401) showLogin(); else $('loading').textContent = err.message;
  }
})();
