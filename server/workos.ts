// WorkOS shows the sign-in page, emails the code and tells us who it is. https://workos.com/docs/reference/authkit
export interface Workos {
  signInUrl(redirectUri: string, state: string): string;
  whoSignedIn(code: string): Promise<{ id: string; email: string; session: string | null }>;
  endSession(session: string): Promise<unknown>;
  deleteUser(id: string): Promise<unknown>;
}

interface Settings {
  apiKey: string;
  clientId: string;
  /** Another address only in tests. */
  url?: string;
}

export function connectWorkos({ apiKey, clientId, url = 'https://api.workos.com' }: Settings): Workos {
  async function call(path: string, body?: unknown, method = 'POST') {
    const response = await fetch(`${url}/user_management/${path}`, {
      method,
      headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!response.ok) throw new Error(`WorkOS ${path.split('/')[0]} answered ${response.status}`);
    return response.status === 204 ? null : response.json().catch(() => null);
  }

  return {
    signInUrl(redirectUri, state) {
      const query = new URLSearchParams({
        response_type: 'code',
        provider: 'authkit',
        client_id: clientId,
        redirect_uri: redirectUri,
        state,
      });
      return `${url}/user_management/authorize?${query}`;
    },
    async whoSignedIn(code) {
      const { user, access_token: accessToken } = await call('authenticate', {
        grant_type: 'authorization_code',
        client_id: clientId,
        client_secret: apiKey,
        code,
      });
      // The token comes straight from WorkOS over https, so its content needs no further check
      const claims = JSON.parse(Buffer.from(accessToken.split('.')[1], 'base64url').toString());
      return { id: user.id, email: user.email, session: claims.sid ?? null };
    },
    /** Without this, the next person on the same computer would be signed in as this one again. */
    endSession: (session) => call('sessions/revoke', { session_id: session }),
    deleteUser: (id) => call(`users/${encodeURIComponent(id)}`, undefined, 'DELETE'),
  };
}
