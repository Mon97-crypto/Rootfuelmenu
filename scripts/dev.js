// Local server: serves public/ and runs the api/ functions, saving to .local-store instead of Vercel Blob.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
process.env.RF_LOCAL_STORE ||= join(root, '.local-store');
process.env.ADMIN_PASSWORD ||= 'local-password';
const port = Number(process.env.PORT || 3000);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml' };
const ROUTES = { '/api/menu': 'menu.js', '/api/admin/session': 'admin/session.js', '/api/admin/menu': 'admin/menu.js', '/api/admin/photo': 'admin/photo.js' };

createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);
  try {
    if (ROUTES[url.pathname]) {
      const handler = (await import(join(root, 'api', ROUTES[url.pathname])))[req.method];
      if (!handler) return res.writeHead(405).end();
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const out = await handler(new Request(url, { method: req.method, headers: req.headers, body }));
      res.writeHead(out.status, Object.fromEntries(out.headers));
      return res.end(Buffer.from(await out.arrayBuffer()));
    }
    const p = normalize(decodeURIComponent(url.pathname));
    const file = p.startsWith('/local-photos/')
      ? join(process.env.RF_LOCAL_STORE, 'photos', p.slice(14))
      : join(root, 'public', p === '/' ? 'index.html' : extname(p) ? p : p + '.html');
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': TYPES[extname(file)] || 'application/octet-stream' }).end(data);
  } catch (err) {
    if (err.code !== 'ENOENT') console.error(err);
    res.writeHead(err.code === 'ENOENT' ? 404 : 500).end();
  }
}).listen(port, () => console.log(`Menu:  http://localhost:${port}\nAdmin: http://localhost:${port}/admin  (password: ${process.env.ADMIN_PASSWORD === 'local-password' ? 'local-password' : 'your ADMIN_PASSWORD'})`));
