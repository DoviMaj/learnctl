type Name = 'DATABASE_URL' | 'WORKOS_API_KEY' | 'WORKOS_CLIENT_ID';

/** The only place that reads secrets. Their names are in .env.example. */
export function readEnv(name: Name): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. See .env.example.`);
  return value;
}
