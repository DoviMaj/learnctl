// Opens the app on this computer: npm start. A page opened straight from the disk may not read the recordings.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const isPublic = (path) => path === '/index.html' || /^\/voices\/[\w/-]+\.(json|mp3)$/.test(path);

/** Hands a request to the API in the form Vercel uses, and sends its answer back. */
async function askApi(api, request, response) {
  const chunks = await Array.fromAsync(request);
  const answer = await api(new Request(`http://${request.headers.host}${request.url}`, {
    method: request.method, headers: request.headers, body: chunks.length ? Buffer.concat(chunks) : undefined,
  }));
  response.writeHead(answer.status, [...answer.headers].flat());
  response.end(Buffer.from(await answer.arrayBuffer()));
}

export const serve = (port, api) => createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  if (api && pathname.startsWith('/api/')) {
    askApi(api, request, response);
    return;
  }
  const path = normalize(pathname === '/' ? '/index.html' : pathname);
  const file = join(root, path);
  const size = isPublic(path) ? statSync(file, { throwIfNoEntry: false })?.size : undefined;
  if (size === undefined) {
    response.writeHead(404).end('Not found');
    return;
  }
  const headers = { 'content-type': TYPES[extname(file)], 'cache-control': 'no-cache', 'accept-ranges': 'bytes' };
  // Safari plays a sound only from a server that can send a part of it
  const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.range ?? '');
  const start = range ? Number(range[1]) : 0;
  const end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if (range && start > end) {
    response.writeHead(416, { 'content-range': `bytes */${size}` }).end();
    return;
  }
  if (range) headers['content-range'] = `bytes ${start}-${end}/${size}`;
  response.writeHead(range ? 206 : 200, { ...headers, 'content-length': end - start + 1 });
  createReadStream(file, { start, end }).pipe(response);
}).listen(port, '127.0.0.1', () => console.log(`learnctl: http://localhost:${port}`));

if (process.argv[1] === fileURLToPath(import.meta.url)) serve(Number(process.env.PORT ?? 5180));
