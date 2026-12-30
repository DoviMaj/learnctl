// npm run online: the app with sign-in on this computer. The people and progress are in memory and gone when it stops.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { createApi } from '../server/api.mjs';
import { workos } from '../server/workos.mjs';
import { serve } from './serve.mjs';

const database = new PGlite();
await database.exec(readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8'));
const { WORKOS_API_KEY: apiKey, WORKOS_CLIENT_ID: clientId, WORKOS_URL: url, PORT = 5181 } = process.env;
serve(Number(PORT), createApi({
  query: async (text, values) => (await database.query(text, values)).rows,
  workos: workos({ apiKey, clientId, url }),
}));
