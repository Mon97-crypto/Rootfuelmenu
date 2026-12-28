/* Builds the printable menu (A4 or A3) and the QR code in the browser. Sizes are in millimetres. */
window.RFPrint = (() => {
  const INK = '#1b2a20', MUTE = '#59665c', GREEN = '#0e2419', BUTTER = '#f1d77a', CREAM = '#f3ecd9';
  const DIET = { v: ['#2f8f48', 'Veg'], e: ['#c98a14', 'Egg'], n: ['#b8432c', 'Non-veg'] };
  const PT = 0.3528; // one point in mm
  const FONTS = { display: ['Fraunces-Bold', '700 {}px Fraunces, serif'], script: ['Caveat-Bold', '700 {}px Caveat, cursive'], body: ['DMSans-Regular', '400 {}px "DM Sans", sans-serif'], bold: ['DMSans-Bold', '700 {}px "DM Sans", sans-serif'] };
  const PAPER = {
    a4: { w: 210, h: 297, margin: 11, cols: 2, gutter: 8, header: 66, pic: 13.5, name: 10.6, band: 19, scales: [1, 0.96, 0.92], pages: 6 },
    // Aim for whole double-sided sheets (A4: three, A3: one), shrinking a little if that makes it fit.
    a3: { w: 297, h: 420, margin: 13, cols: 4, gutter: 7, header: 68, pic: 10.5, name: 9.9, band: 15, scales: [1.1, 1.06, 1.03, 1, 0.97, 0.94, 0.91], pages: 2 },
  };
  const photoUrl = (img) => (img.includes('/') ? img : `/img/${img}.webp`);
  const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });

  /* ---------- QR ---------- */
  const qrModules = (url) => {
    const q = qrcode(0, 'M');
    q.addData(url); q.make();
    const n = q.getModuleCount(), runs = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
      if (!q.isDark(r, c)) continue;
      const from = c;
      while (c + 1 < n && q.isDark(r, c + 1)) c++;
      runs.push([from, r, c - from + 1]);
    }
    return { n, runs };
  };
  const qrCard = async (cv, url) => {
    const { n, runs } = qrModules(url), g = cv.getContext('2d');
    const m = Math.floor(cv.width / (n + 8)), off = Math.round((cv.width - m * n) / 2);
    await document.fonts.load('700 100px Fraunces').catch(() => {});
    g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
    g.fillStyle = GREEN;
    runs.forEach(([x, y, w]) => g.fillRect(off + x * m, off + y * m, w * m, m));
    g.font = '700 118px Fraunces, serif'; g.textAlign = 'center';
    g.fillText('Scan for our menu', cv.width / 2, cv.height - 130);
  };

  /* ---------- loading ---------- */
  let libs;
  const loadLibs = () => (libs ||= (async () => {
    await new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src: '/vendor/jspdf-4.2.1.min.js', onload: ok, onerror: () => no(new Error('PDF library failed to load')) })));
    const files = {};
    await Promise.all(Object.values(FONTS).map(async ([name]) => {
      const res = await fetch(`/fonts/${name}.ttf`);
      if (!res.ok) throw new Error(`Font ${name} failed to load`);
      let bin = '';
      new Uint8Array(await res.arrayBuffer()).forEach((b) => { bin += String.fromCharCode(b); });
      files[name] = btoa(bin);
    }));
    return files;
  })().catch((err) => { libs = null; throw err; }));

  const loadPhotos = async (keys) => {
    const photos = new Map(), queue = [...keys];
    const worker = async () => {
      for (let key; (key = queue.shift());) {
        try {
          // The page may have cached an uploaded photo without cross-site permission, so ask again if needed.
          const res = await fetch(photoUrl(key)).catch(() => fetch(photoUrl(key), { cache: 'reload' }));
          if (res.ok) photos.set(key, await createImageBitmap(await res.blob()));
        } catch { /* left out and counted by the caller */ }
      }
    };
    await Promise.all(Array.from({ length: 8 }, worker));
    return photos;
  };
  const plate = (bmp, px, bg) => {
    const c = canvas(px, px), g = c.getContext('2d'), side = Math.min(bmp.width, bmp.height);
    g.fillStyle = bg; g.fillRect(0, 0, px, px);
    g.beginPath(); g.arc(px / 2, px / 2, px / 2, 0, 7); g.clip();
    g.imageSmoothingQuality = 'high';
    g.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, px, px);
    return c.toDataURL('image/jpeg', 0.86);
  };
  const headerArt = (hero, w, h) => {
    const c = canvas(2000, Math.round(2000 * h / w)), g = c.getContext('2d');
    g.fillStyle = GREEN; g.fillRect(0, 0, c.width, c.height);
    if (hero) {
      const s = Math.max((c.width * 0.72) / hero.width, c.height / hero.height), iw = hero.width * s, ih = hero.height * s;
      g.drawImage(hero, c.width - iw, (c.height - ih) / 2, iw, ih);
      const grad = g.createLinearGradient(c.width * 0.26, 0, c.width * 0.68, 0);
      grad.addColorStop(0, GREEN); grad.addColorStop(1, 'rgba(14,36,25,0)');
      g.fillStyle = grad; g.fillRect(0, 0, c.width, c.height);
    }
    return c.toDataURL('image/jpeg', 0.88);
  };

  /* ---------- the PDF ---------- */
  const build = (menu, size, url, files, photos, k) => {
    const P = PAPER[size], doc = new jspdf.jsPDF({ unit: 'mm', format: size, compress: true });
    Object.values(FONTS).forEach(([name]) => { doc.addFileToVFS(`${name}.ttf`, files[name]); doc.addFont(`${name}.ttf`, name, 'normal'); });
    doc.setProperties({ title: 'Root Fuel menu' });
    const inner = P.w - 2 * P.margin, colW = (inner - P.gutter * (P.cols - 1)) / P.cols, bottom = P.h - P.margin - 9;
    const g2 = canvas(1, 1).getContext('2d');
    // The PDF fonts cover Latin letters and ₹. Anything else, such as Kannada, is drawn as a picture of the text.
    const plain = (s) => /^[\x20-\x7e\u00a0-\u017f\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u20b9\u2212]*$/.test(s);
    const css = (font, px) => FONTS[font][1].replace('{}', px);
    const width = (s, font, pt) => {
      if (plain(s)) { doc.setFont(FONTS[font][0], 'normal'); doc.setFontSize(pt); return doc.getTextWidth(s); }
      g2.font = css(font, 100); return g2.measureText(s).width / 100 * pt * PT;
    };
    const wrap = (s, font, pt, max) => {
      const lines = [];
      let line = '';
      for (let word of s.split(/\s+/)) {
        while (width(word, font, pt) > max && word.length > 1) { // a single word wider than the column
          let n = word.length; while (n > 1 && width(word.slice(0, n), font, pt) > max) n--;
          if (line) { lines.push(line); line = ''; }
          lines.push(word.slice(0, n)); word = word.slice(n);
        }
        if (line && width(`${line} ${word}`, font, pt) > max) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word;
      }
      return line ? [...lines, line] : lines;
    };
    const text = (s, x, y, font, pt, color, align = 'left') => {
      const w = width(s, font, pt), left = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
      if (plain(s)) { doc.setTextColor(color); doc.text(s, left, y); return w; }
      const px = 90, c = canvas(Math.ceil(w / (pt * PT) * px) + 8, px * 2), g = c.getContext('2d');
      g.font = css(font, px); g.fillStyle = color; g.fillText(s, 0, px * 1.3);
      const mm = pt * PT / px;
      doc.addImage(c.toDataURL('image/png'), 'PNG', left, y - px * 1.3 * mm, c.width * mm, c.height * mm);
      return w;
    };
    const dot = (d, x, y, s) => {
      doc.setDrawColor(DIET[d][0]); doc.setFillColor(DIET[d][0]); doc.setLineWidth(s * 0.1);
      doc.roundedRect(x, y, s, s, s * 0.15, s * 0.15, 'S');
      if (d === 'n') doc.triangle(x + s * 0.24, y + s * 0.74, x + s * 0.76, y + s * 0.74, x + s / 2, y + s * 0.24, 'F');
      else doc.circle(x + s / 2, y + s / 2, s * 0.24, 'F');
    };
    const cache = new Map();
    const picture = (key, bg, px, x, y, d) => {
      const id = `${key}|${bg}|${px}`;
      if (!cache.has(id)) cache.set(id, plate(photos.get(key), px, bg));
      doc.addImage(cache.get(id), 'JPEG', x, y, d, d, id);
    };
    const drawQr = (x, y, s) => {
      const { n, runs } = qrModules(url), m = s / (n + 8);
      doc.setFillColor('#ffffff'); doc.roundedRect(x, y, s, s, 2, 2, 'F');
      doc.setFillColor(GREEN);
      runs.forEach(([c, r, w]) => doc.rect(x + (c + 4) * m, y + (r + 4) * m, w * m, m, 'F'));
    };

    /* header, first page only */
    const u = P.header / 66, H = P.header, x0 = P.margin;
    doc.addImage(headerArt(photos.get('hero'), P.w, H), 'JPEG', 0, 0, P.w, H);
    if (photos.get('logo')) {
      const bmp = photos.get('logo'), c = canvas(480, 480), g = c.getContext('2d');
      g.beginPath(); g.arc(240, 240, 240, 0, 7); g.fillStyle = '#fff'; g.fill(); g.clip(); g.drawImage(bmp, 0, 0, 480, 480);
      doc.addImage(c.toDataURL('image/png'), 'PNG', x0, 8 * u, 19 * u, 19 * u);
    }
    text('Protein rich healthy café', x0 + 22 * u, 17 * u, 'bold', 9.5 * u, CREAM);
    text('Meals, bowls, shakes', x0 + 22 * u, 21.6 * u, 'body', 9 * u, '#cfd8c9');
    text('Root Fuel', x0, 42 * u, 'display', 39 * u, CREAM);
    text('Fuel your day naturally', x0, 50 * u, 'script', 18 * u, BUTTER);
    const phone = menu.phone.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2');
    text(`Order on ${phone}`, x0, 58 * u, 'bold', 10 * u, CREAM);
    const Q = 34 * u, qx = P.w - P.margin - Q, qy = 9 * u;
    doc.setFillColor('#ffffff'); doc.roundedRect(qx, qy, Q, Q + 9.5 * u, 2.5 * u, 2.5 * u, 'F');
    drawQr(qx, qy, Q);
    text('Scan to order', qx + Q / 2, qy + Q + 1.6 * u, 'bold', 9 * u, GREEN, 'center');
    text('Latest menu and prices', qx + Q / 2, qy + Q + 5.6 * u, 'body', 6.8 * u, MUTE, 'center');

    /* measuring */
    const pic = P.pic * k, pad = 3.2 * k, tx = pic + pad, nameLH = P.name * 0.405 * k, descLH = 3.25 * k, dotS = 2.9 * k;
    const item = (it) => {
      const price = `₹${it.pr}`, pw = width(price, 'bold', 11 * k);
      const names = wrap(it.n, 'display', P.name * k, colW - tx - pw - 3 * k - dotS - 1.6 * k);
      const desc = it.x ? wrap(it.x, 'body', 7.4 * k, colW - tx) : [];
      const facts = [it.k && `${it.k} kcal`, it.c && `${it.c} g carbs`].filter(Boolean).join(', ');
      const pro = it.p ? `${it.p} g protein` : '';
      const split = pro && facts && width(pro, 'bold', 7.8 * k) + 2.4 * k + width(facts, 'body', 7.8 * k) > colW - tx; // too wide for one line
      const th = names.length * nameLH + (pro || facts ? (split ? 7.2 : 3.7) * k : 0) + desc.length * descLH;
      return { it, price, names, desc, facts, pro, split, th, h: Math.max(pic, th) + 2.8 * k };
    };
    const drawItem = (b, x, y, soil) => {
      const { it } = b, bh = b.h - 2.8 * k;
      if (it.img && photos.has(it.img)) picture(it.img, '#ffffff', 200, x, y + (bh - pic) / 2, pic);
      else { doc.setDrawColor('#c9cfc6'); doc.setLineWidth(0.25); doc.circle(x + pic / 2, y + bh / 2, pic / 2 - 0.2, 'S'); }
      let ty = y + (bh - b.th) / 2 + 3.3 * k;
      dot(it.d, x + tx, ty - dotS + 0.35 * k, dotS);
      text(b.price, x + colW, ty, 'bold', 11 * k, INK, 'right');
      b.names.forEach((l) => { text(l, x + tx + dotS + 1.6 * k, ty, 'display', P.name * k, INK); ty += nameLH; });
      if (b.pro || b.facts) {
        const w = b.pro ? text(b.pro, x + tx, ty - 0.2 * k, 'bold', 7.8 * k, soil) : 0;
        if (b.split) ty += 3.5 * k;
        if (b.facts) text(b.facts, x + tx + (w && !b.split ? w + 2.4 * k : 0), ty - 0.2 * k, 'body', 7.8 * k, MUTE);
        ty += 3.7 * k;
      }
      b.desc.forEach((l) => { text(l, x + tx, ty - 0.4 * k, 'body', 7.4 * k, MUTE); ty += descLH; });
    };
    const heading = (s) => {
      const names = wrap(s.name, 'display', 15 * k, colW);
      const inline = s.note && names.length === 1 && width(s.name, 'display', 15 * k) + width(s.note, 'body', 8 * k) + 3 * k < colW;
      const notes = !s.note ? [] : inline ? [s.note] : wrap(s.note, 'body', 8 * k, colW);
      return { head: true, names, notes, inline, h: names.length * 6 * k + (inline ? 0 : notes.length * 3.6 * k) + 2.6 * k };
    };
    const GAP = 4.5 * k; // above a heading that is not at the top of a column
    const drawHeading = (b, x, y, soil) => {
      let ty = y + 4.6 * k;
      b.names.forEach((l) => { text(l, x, ty, 'display', 15 * k, soil); ty += 6 * k; });
      if (b.inline) text(b.notes[0], x + width(b.names[0], 'display', 15 * k) + 3 * k, ty - 6 * k, 'body', 8 * k, MUTE);
      else b.notes.forEach((l) => { text(l, x, ty - 1.6 * k, 'body', 8 * k, MUTE); ty += 3.6 * k; });
    };

    /* Fill the columns to height max; a heading always keeps its first dish. Returns placements and what is left. */
    const fill = (blocks, max) => {
      const put = [];
      let col = 0, y = 0, used = 0, i = 0;
      for (; i < blocks.length; i++) {
        const b = blocks[i], need = () => (b.head && y ? GAP : 0) + b.h + (b.head && blocks[i + 1] ? blocks[i + 1].h : 0);
        if (y + need() > max && y) { if (++col === P.cols) break; y = 0; }
        if (b.head && y) y += GAP;
        put.push([b, col, y]); y += b.h; used = Math.max(used, y);
      }
      return { put, used, rest: blocks.slice(i) };
    };

    let y = P.header + 7 * k;
    const newPage = () => { doc.addPage(size); y = P.margin; };
    const BAND = P.band * k, STRIP = 8.5 * k;
    RF_LAYERS.forEach(([name, nick, accent, soil, lead]) => {
      const secs = menu.sections.filter((s) => s.layer === name && s.items.length);
      if (!secs.length) return;
      let blocks = secs.flatMap((s) => [heading(s), ...s.items.map(item)]), first = true;
      while (blocks.length) {
        const top = first ? BAND + 5 * k : STRIP + 4 * k;
        if (bottom - y - top < Math.max(48 * k, blocks[0].h + (blocks[1]?.h || 0)) && y > P.margin) { newPage(); continue; }
        const room = bottom - y - top;
        // Smallest height at which everything fits, so the columns end level.
        let h = Math.min(room, blocks.reduce((a, b) => a + b.h, 0) / P.cols), res = fill(blocks, h);
        while (res.rest.length && h < room) { h = Math.min(room, h + 1.5); res = fill(blocks, h); }
        doc.setFillColor(soil);
        if (first) {
          doc.roundedRect(P.margin, y, inner, BAND, 4 * k, 4 * k, 'F');
          const w = text(name, P.margin + 6 * k, y + BAND * 0.69, 'display', BAND * 1.62, CREAM);
          text(nick, P.margin + 6 * k + w + 5 * k, y + BAND * 0.665, 'script', BAND * 0.9, accent);
          const have = secs.flatMap((s) => s.items).map((i) => i.img).filter((i) => i && photos.has(i));
          [...new Set([...lead.filter((l) => have.includes(l)), ...have])].slice(0, 3).forEach((key, i) => picture(key, soil, 340, P.w - P.margin - (i + 1) * (BAND - 1 * k) - 2 * k, y + 1 * k, BAND - 2 * k));
        } else {
          doc.roundedRect(P.margin, y, inner, STRIP, 2.5 * k, 2.5 * k, 'F');
          text(`${name}, continued`, P.margin + 4 * k, y + 5.9 * k, 'display', 13 * k, CREAM);
        }
        y += top;
        res.put.forEach(([b, col, by]) => (b.head ? drawHeading : drawItem)(b, P.margin + col * (colW + P.gutter), y + by, soil));
        y += res.used + 5 * k;
        blocks = res.rest; first = false;
        if (blocks.length) newPage();
      }
    });

    /* footer on every page */
    const pages = doc.getNumberOfPages(), fy = P.h - P.margin + 1.5, f = size === 'a3' ? 1.2 : 1;
    const date = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
    for (let p = 1; p <= pages; p++) {
      doc.setPage(p);
      doc.setDrawColor('#cdd3ca'); doc.setLineWidth(0.25); doc.line(P.margin, fy - 5.5 * f, P.w - P.margin, fy - 5.5 * f);
      let x = P.margin;
      Object.entries(DIET).forEach(([d, [, label]]) => { dot(d, x, fy - 2.3 * f, 2.7 * f); x += 3.9 * f + text(label, x + 3.9 * f, fy, 'body', 7.5 * f, MUTE) + 4 * f; });
      text(size === 'a3' ? 'Sarjapura Rd, behind Max, near Cult Fit, Bengaluru 562125' : 'Sarjapura Rd, behind Max, near Cult Fit', P.w / 2 - 2, fy, 'body', 7.5 * f, MUTE, 'center');
      text(`Prices as of ${date}. Page ${p} of ${pages}`, P.w - P.margin, fy, 'body', 7.5 * f, MUTE, 'right');
    }
    return { doc, pages };
  };

  const menuPdf = async (menu, size, url) => {
    const keys = new Set(menu.sections.flatMap((s) => s.items.map((i) => i.img)).filter(Boolean));
    const [files, photos] = await Promise.all([loadLibs(), loadPhotos(new Set(['hero', 'logo', ...keys]))]);
    let out;
    for (const k of PAPER[size].scales) {
      const next = build(menu, size, url, files, photos, k);
      if (!out || next.pages < out.pages) out = next;
      if (out.pages <= PAPER[size].pages) break;
    }
    return { blob: out.doc.output('blob'), pages: out.pages, missing: [...keys].filter((x) => !photos.has(x)).length };
  };
  return { menuPdf, qrCard };
})();
