import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { dirname, extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const publicRoot = await realpath(resolve(dirname(fileURLToPath(import.meta.url)), 'public'));
const port = Number(process.env.PORT || 3000);
const host = process.env.HOST || '0.0.0.0';

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
};

const securityHeaders = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; frame-ancestors 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
};

createServer(async (request, response) => {
  const send = (status, text, extraHeaders = {}) => {
    const body = Buffer.from(text);
    response.writeHead(status, {
      ...securityHeaders,
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Length': body.length,
      ...extraHeaders,
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  };

  if (!['GET', 'HEAD'].includes(request.method)) {
    send(405, 'Method not allowed.\n', { Allow: 'GET, HEAD' });
    return;
  }

  let pathname;
  try {
    const rawPath = (request.url || '/').split('?')[0];
    if (!rawPath.startsWith('/')) throw new Error('Expected an origin-form path.');
    pathname = decodeURIComponent(rawPath);
    if (pathname.includes('\0') || pathname.includes('\\')) throw new Error('Invalid path.');
  } catch {
    send(400, 'Invalid request path.\n');
    return;
  }

  if (pathname.split('/').includes('..')) {
    send(403, 'Forbidden.\n');
    return;
  }

  try {
    const candidate = resolve(publicRoot, `.${pathname === '/' ? '/index.html' : pathname}`);
    const filePath = await realpath(candidate);
    if (!filePath.startsWith(`${publicRoot}${sep}`)) {
      send(403, 'Forbidden.\n');
      return;
    }

    const contentType = mimeTypes[extname(filePath)];
    if (!contentType) {
      send(404, 'Not found.\n');
      return;
    }
    const body = await readFile(filePath);
    response.writeHead(200, {
      ...securityHeaders,
      'Content-Type': contentType,
      'Content-Length': body.length,
    });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    if (['ENOENT', 'ENOTDIR', 'EISDIR'].includes(error.code)) {
      send(404, 'Not found.\n');
    } else {
      console.error('Unable to serve a request:', error.message);
      send(500, 'Unable to serve this request.\n');
    }
  }
}).listen(port, host, () => {
  console.log(`TestDriver onboarding demo available on http://${host}:${port}`);
});
