// Creates the tables of server/schema.sql in the database of DATABASE_URL. Safe to run again.
import { readFileSync } from 'node:fs';
import { neon } from '@neondatabase/serverless';
import { readEnv } from '../server/env.ts';

const sql = neon(readEnv('DATABASE_URL'));
const schema = readFileSync(new URL('../server/schema.sql', import.meta.url), 'utf8').replace(/^\s*--.*$/gm, '');
const statements = schema.split(';').map((text) => text.trim());
for (const statement of statements.filter(Boolean)) await sql.query(statement);
console.log('The tables are ready.');
