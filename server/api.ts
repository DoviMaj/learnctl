// Everything under /api: sign-in, and each person's progress. The app works without it: see src/progress/account.ts.
import { timingSafeEqual } from 'node:crypto';
import type { Workos } from './workos.ts';

const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;
const SIGN_IN_LIFE_MS = 30 * MINUTE_MS;
const SESSION_LIFE_MS = 365 * DAY_MS;
const RENEW_AFTER_MS = 7 * DAY_MS;
const MAX_BODY_LENGTH = 200_000;
// __Host-: the browser only takes these over https, for this address and all of its paths
const SESSION_COOKIE = '__Host-session';
const STATE_COOKIE = '__Host-sign-in';

/** Runs one statement. The caller says which columns the rows have. */
export type Query = <Row>(text: string, values: unknown[]) => Promise<Row[]>;

interface AccountRow {
  id: string;
  workos_id: string;
  email: string;
  /** JSON text */
  state: string | null;
  version: number;
  workos_session: string | null;
  is_old: boolean;
}

class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

function answer(body: string | null, status: number, headers: Record<string, string>, cookies: string[]) {
  const all = new Headers({ 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers });
  for (const cookie of cookies) all.append('set-cookie', cookie);
  return new Response(body, { status, headers: all });
}
const json = (body: unknown, { status = 200, cookies = [] }: { status?: number; cookies?: string[] } = {}) =>
  answer(JSON.stringify(body), status, { 'content-type': 'application/json' }, cookies);
const redirect = (location: string, cookies: string[] = []) => answer(null, 302, { location }, cookies);

const setCookie = (name: string, value: string, lifeMs: number) =>
  `${name}=${value}; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=${Math.floor(lifeMs / 1000)}`;

function readCookie(request: Request, name: string) {
  const cookies = (request.headers.get('cookie') ?? '').split(/;\s*/);
  return cookies.find((cookie) => cookie.startsWith(`${name}=`))?.slice(name.length + 1);
}

const toHex = (bytes: ArrayBuffer | Uint8Array<ArrayBuffer>) => Buffer.from(bytes as ArrayBuffer).toString('hex');
const newToken = () => toHex(crypto.getRandomValues(new Uint8Array(32)));
const hashOf = async (text: string) => toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

async function readBody(request: Request): Promise<Record<string, unknown>> {
  const text = await request.text();
  if (text.length > MAX_BODY_LENGTH) throw new ApiError(413, 'too-big');
  try {
    const body = JSON.parse(text);
    if (body && typeof body === 'object') return body;
  } catch {
    // Not JSON
  }
  throw new ApiError(400, 'bad-request');
}

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

const isSame = (first: string, second: string) =>
  first.length === second.length && timingSafeEqual(Buffer.from(first), Buffer.from(second));

export function createApi({ query, workos }: { query: Query; workos: Workos }) {
  async function readSession(request: Request, now: number) {
    const token = readCookie(request, SESSION_COOKIE);
    if (!token) throw new ApiError(401, 'signed-out');
    const tokenHash = await hashOf(token);
    const [account] = await query<AccountRow>(
      `SELECT accounts.id, workos_id, email, state, version, workos_session, expires_at < $3 AS is_old
       FROM sessions JOIN accounts ON accounts.id = account_id WHERE token_hash = $1 AND expires_at > $2`,
      [tokenHash, now, now + SESSION_LIFE_MS - RENEW_AFTER_MS],
    );
    if (!account) throw new ApiError(401, 'signed-out');
    return { token, tokenHash, account };
  }

  const routes: Record<string, (request: Request, now: number) => Promise<Response>> = {
    async 'GET /api/sign-in'(request) {
      // Comes back with the person, so nobody can finish a sign-in that another browser started
      const state = newToken();
      const { origin } = new URL(request.url);
      return redirect(workos.signInUrl(`${origin}/api/callback`, state), [
        setCookie(STATE_COOKIE, state, SIGN_IN_LIFE_MS),
      ]);
    },

    async 'GET /api/callback'(request, now) {
      const { searchParams } = new URL(request.url);
      const done = [setCookie(STATE_COOKIE, '', 0)];
      const code = searchParams.get('code');
      const state = readCookie(request, STATE_COOKIE);
      if (!code || !state || !isSame(state, searchParams.get('state') ?? '')) return redirect('/?sign-in=failed', done);
      let person;
      try {
        person = await workos.whoSignedIn(code);
      } catch (error) {
        console.error(JSON.stringify({ event: 'sign_in_failed', reason: messageOf(error) }));
        return redirect('/?sign-in=failed', done);
      }
      const token = newToken();
      const [account] = await query<{ id: string }>(
        `INSERT INTO accounts (id, workos_id, email, created_at) VALUES ($1, $2, $3, $4)
         ON CONFLICT (workos_id) DO UPDATE SET email = excluded.email RETURNING id`,
        [crypto.randomUUID(), person.id, person.email, now],
      );
      await query('INSERT INTO sessions (token_hash, account_id, workos_session, expires_at) VALUES ($1, $2, $3, $4)', [
        await hashOf(token),
        account.id,
        person.session,
        now + SESSION_LIFE_MS,
      ]);
      await query('DELETE FROM sessions WHERE expires_at <= $1', [now]);
      return redirect('/', [setCookie(SESSION_COOKIE, token, SESSION_LIFE_MS), ...done]);
    },

    async 'GET /api/progress'(request, now) {
      const { token, tokenHash, account } = await readSession(request, now);
      const { email, version, state } = account;
      const cookies = [];
      if (account.is_old) {
        await query('UPDATE sessions SET expires_at = $1 WHERE token_hash = $2', [now + SESSION_LIFE_MS, tokenHash]);
        cookies.push(setCookie(SESSION_COOKIE, token, SESSION_LIFE_MS));
      }
      return json({ email, version, state: state ? JSON.parse(state) : null }, { cookies });
    },

    /** Saves only on top of the version the page has seen. After "changed" the page reads, merges and saves again. */
    async 'PUT /api/progress'(request, now) {
      const { account } = await readSession(request, now);
      const { email, version, state } = await readBody(request);
      if (!state || typeof state !== 'object' || Array.isArray(state) || !Number.isInteger(version)) {
        throw new ApiError(400, 'bad-request');
      }
      if (email !== account.email) throw new ApiError(409, 'other-account');
      const saved = await query<{ version: number }>(
        'UPDATE accounts SET state = $1, version = version + 1 WHERE id = $2 AND version = $3 RETURNING version',
        [JSON.stringify(state), account.id, version],
      );
      if (saved.length !== 1) throw new ApiError(409, 'changed');
      return json({ version: saved[0].version });
    },

    async 'POST /api/sign-out'(request, now) {
      const { tokenHash, account } = await readSession(request, now);
      if (account.workos_session) {
        await workos.endSession(account.workos_session).catch((error: unknown) => {
          console.error(JSON.stringify({ event: 'end_session_failed', reason: messageOf(error) }));
        });
      }
      await query('DELETE FROM sessions WHERE token_hash = $1', [tokenHash]);
      return json({ ok: true }, { cookies: [setCookie(SESSION_COOKIE, '', 0)] });
    },

    async 'DELETE /api/account'(request, now) {
      const { account } = await readSession(request, now);
      // First at WorkOS: if that fails, the person is still signed in here and can try again
      await workos.deleteUser(account.workos_id);
      await query('DELETE FROM accounts WHERE id = $1', [account.id]);
      return json({ ok: true }, { cookies: [setCookie(SESSION_COOKIE, '', 0)] });
    },
  };

  return async function handle(request: Request): Promise<Response> {
    const { pathname, origin } = new URL(request.url);
    try {
      const route = routes[`${request.method} ${pathname}`];
      if (!route) throw new ApiError(404, 'not-found');
      // Another site can't act for someone who is signed in here
      if (request.method !== 'GET' && request.headers.get('origin') !== origin) throw new ApiError(403, 'other-site');
      return await route(request, Date.now());
    } catch (error) {
      if (error instanceof ApiError) return json({ error: error.code }, { status: error.status });
      console.error(JSON.stringify({ event: 'failed', reason: messageOf(error) }));
      return json({ error: 'unavailable' }, { status: 500 });
    }
  };
}
