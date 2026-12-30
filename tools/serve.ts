// Serves the built app with the API, with the same headers as online (vercel.json), so tests see what people get.
import { readFileSync } from 'node:fs';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { join, normalize } from 'node:path';
import { buffer } from 'node:stream/consumers';
import { fileURLToPath } from 'node:url';
import { sendFile } from './send-file.ts';

type Api = (request: Request) => Promise<Response>;

const root = fileURLToPath(new URL('..', import.meta.url));
const [{ headers: HEADERS }]: { headers: { key: string; value: string }[] }[] = JSON.parse(
  readFileSync(`${root}/vercel.json`, 'utf8'),
).headers;

/** Hands a request to the API in the form Vercel uses, and sends its answer back. */
async function askApi(api: Api, request: IncomingMessage, response: ServerResponse) {
  const body = await buffer(request);
  const answer = await api(
    new Request(`http://${request.headers.host}${request.url}`, {
      method: request.method,
      headers: request.headers as Record<string, string>,
      body: body.length > 0 ? new Uint8Array(body) : undefined,
    }),
  );
  response.writeHead(answer.status, [...answer.headers].flat());
  response.end(Buffer.from(await answer.arrayBuffer()));
}

export function serve(port: number, api: Api) {
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    if (pathname.startsWith('/api/')) {
      void askApi(api, request, response);
      return;
    }
    for (const { key, value } of HEADERS) response.setHeader(key, value);
    const path = normalize(pathname === '/' ? '/index.html' : pathname);
    if (!sendFile(join(root, 'dist', path), request, response)) response.writeHead(404).end('Not found');
  });
  server.listen(port, '127.0.0.1', () => console.log(`learnctl: http://localhost:${port}`));
}
