// npm run online: the app with sign-in on this computer. The people and progress are in memory and gone when it stops.
import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { createApi } from '../server/api.ts';
import { readEnv } from '../server/env.ts';
import { connectWorkos } from '../server/workos.ts';
import { serve } from './serve.ts';

const database = new PGlite();
await database.exec(readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8'));
const { WORKOS_URL: url, PORT = '5181' } = process.env;
const api = createApi({
  query: async <Row>(text: string, values: unknown[]) => (await database.query<Row>(text, values)).rows,
  workos: connectWorkos({ apiKey: readEnv('WORKOS_API_KEY'), clientId: readEnv('WORKOS_CLIENT_ID'), url }),
});
serve(Number(PORT), api);
