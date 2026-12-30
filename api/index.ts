// Vercel runs this for every address under /api (see vercel.json).
import { neon } from '@neondatabase/serverless';
import { createApi } from '../server/api.ts';
import { readEnv } from '../server/env.ts';
import { connectWorkos } from '../server/workos.ts';

const sql = neon(readEnv('DATABASE_URL'));
const handle = createApi({
  query: async <Row>(text: string, values: unknown[]) => (await sql.query(text, values)) as Row[],
  workos: connectWorkos({ apiKey: readEnv('WORKOS_API_KEY'), clientId: readEnv('WORKOS_CLIENT_ID') }),
});

export default { fetch: handle };
