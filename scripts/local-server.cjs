'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const HOST = process.env.HOST || '127.0.0.1';
const START_PORT = Number(process.env.PORT || 4173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.cjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.m4a': 'audio/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff'
};

const BLOCKED_SEGMENTS = new Set([
  '.git', '.github', '.vercel', '.refact', 'node_modules',
  'api', 'scripts', 'supabase', 'tests', 'showcase'
]);

function setSecurityHeaders(res, urlPath) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (urlPath === '/admin.html') {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(self), geolocation=(), payment=()');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  } else {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('X-Robots-Tag', 'index, follow');
  }
}

function send(res, status, body, type = 'text/plain; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function createServer() {
  return http.createServer((req, res) => {
    const method = (req.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      return send(res, 405, 'Method Not Allowed');
    }

    let reqUrl;
    try {
      reqUrl = new URL(req.url || '/', `http://${HOST}`);
    } catch {
      return send(res, 400, 'Bad Request');
    }

    let urlPath;
    try {
      urlPath = decodeURIComponent(reqUrl.pathname);
    } catch {
      return send(res, 400, 'Bad Request');
    }

    setSecurityHeaders(res, urlPath);

    // Local stub for /api/config so static preview loads cleanly without exposing secrets
    if (urlPath === '/api/config') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({
        localPreview: true,
        supabaseUrl: '',
        supabaseAnonKey: '',
        web3formsEnabled: false
      }));
    }

    if (urlPath.startsWith('/api/')) {
      res.writeHead(503, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      return res.end(JSON.stringify({ error: 'Serverless API disabled in static local preview.' }));
    }

    if (urlPath === '/') urlPath = '/index.html';

    // Block dotfiles, archives, and internal directories
    const parts = urlPath.split('/').filter(Boolean);
    if (parts.some((p) => p.startsWith('.') || BLOCKED_SEGMENTS.has(p.toLowerCase()))) {
      return send(res, 403, 'Forbidden');
    }
    if (urlPath.toLowerCase().endsWith('.zip') || urlPath.toLowerCase().endsWith('.env')) {
      return send(res, 403, 'Forbidden');
    }

    const resolved = path.resolve(ROOT, '.' + urlPath);
    if (!resolved.startsWith(ROOT + path.sep) && resolved !== ROOT) {
      return send(res, 403, 'Forbidden');
    }

    fs.stat(resolved, (err, stat) => {
      if (err || !stat.isFile()) {
        return send(res, 404, 'Not Found');
      }
      const ext = path.extname(resolved).toLowerCase();
      const contentType = MIME[ext] || 'application/octet-stream';
      res.writeHead(200, {
        'Content-Type': contentType,
        'Content-Length': stat.size,
        'Cache-Control': 'no-cache'
      });
      if (method === 'HEAD') return res.end();
      const stream = fs.createReadStream(resolved);
      stream.on('error', () => {
        if (!res.headersSent) send(res, 500, 'Internal Server Error');
        else res.end();
      });
      stream.pipe(res);
    });
  });
}

function listenOnFreePort(port) {
  const server = createServer();
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < START_PORT + 20) {
      return listenOnFreePort(port + 1);
    }
    console.error('Server error:', err.message);
    process.exit(1);
  });
  server.listen(port, HOST, () => {
    console.log(`Secure Localhost Ready: http://${HOST}:${port}/`);
    console.log(`Admin Studio Preview:   http://${HOST}:${port}/admin.html`);
    console.log(`Root Directory:         ${ROOT}`);
  });
}

listenOnFreePort(START_PORT);
