// Vercel runs this for every address under /api (see vercel.json).
import { neon } from '@neondatabase/serverless';
import { createApi } from '../server/api.mjs';
import { workos } from '../server/workos.mjs';

const { DATABASE_URL, WORKOS_API_KEY, WORKOS_CLIENT_ID } = process.env;
const sql = neon(DATABASE_URL);
const handle = createApi({
  query: (text, values) => sql.query(text, values),
  workos: workos({ apiKey: WORKOS_API_KEY, clientId: WORKOS_CLIENT_ID }),
});

export default { fetch: handle };
