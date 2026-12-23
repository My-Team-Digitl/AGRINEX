/// <reference types="bun" />
import fs from 'node:fs';
import path from 'node:path';

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const DIST_DIR = path.resolve(import.meta.dir, 'dist');
const BACKEND_URL = (process.env.BACKEND_URL || 'http://localhost:3000').replace(/\/+$/, '');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
};

async function proxyToBackend(req: Request, url: URL): Promise<Response> {
  try {
    const target = `${BACKEND_URL}${url.pathname}${url.search}`;
    const headers = new Headers(req.headers);
    headers.delete('host');
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    return await fetch(target, {
      method: req.method,
      headers,
      body: hasBody ? await req.arrayBuffer() : undefined,
      redirect: 'manual',
    });
  } catch (error) {
    console.error('Backend proxy error:', error instanceof Error ? error.message : error);
    return Response.json({ error: 'Backend unavailable' }, { status: 502 });
  }
}

function resolveStaticFile(pathname: string): string | null {
  let decoded: string;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const candidate = path.resolve(DIST_DIR, decoded.replace(/^\/+/, ''));
  if (candidate !== DIST_DIR && !candidate.startsWith(DIST_DIR + path.sep)) return null;
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  return null;
}

const server = Bun.serve({
  port: PORT,
  hostname: HOST,
  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return proxyToBackend(req, url);
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    const filePath = resolveStaticFile(url.pathname) ?? path.join(DIST_DIR, 'index.html');
    if (!fs.existsSync(filePath)) {
      return new Response('Frontend build not found. Run "bun run build" first.', { status: 500 });
    }

    const headers: Record<string, string> = {};
    const mime = MIME_TYPES[path.extname(filePath).toLowerCase()];
    if (mime) headers['Content-Type'] = mime;
    if (filePath.includes(`${path.sep}assets${path.sep}`)) {
      headers['Cache-Control'] = 'public, max-age=31536000, immutable';
    }

    return new Response(req.method === 'HEAD' ? null : Bun.file(filePath), { headers });
  },
});

console.log(
  `AGRINEX frontend running on http://${HOST}:${server.port} (API proxy -> ${BACKEND_URL})`
);
