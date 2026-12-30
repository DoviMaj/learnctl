// Creates the tables of server/schema.sql in the database of DATABASE_URL. Safe to run again.
import { readFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);
const schema = readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8').replace(/^\s*--.*$/gm, '');
for (const statement of schema.split(';').map((text) => text.trim()).filter(Boolean)) await sql.query(statement);
console.log('The tables are ready.');
