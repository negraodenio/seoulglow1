import { auth } from '../services/firebase';

/**
 * Performs an authenticated fetch to private B2B / admin backend routes (/api/orders, /api/commerce, /api/publish, /api/security).
 * Automatically attaches a fresh Firebase RS256 ID Token in the Authorization Bearer header.
 */
export async function adminFetch(
  input: RequestInfo | URL,
  init: RequestInit = {}
): Promise<Response> {
  const headers = new Headers(init.headers || {});

  try {
    const currentUser = auth.currentUser;
    if (currentUser) {
      const idToken = await currentUser.getIdToken();
      if (idToken) {
        headers.set('Authorization', `Bearer ${idToken}`);
      }
    }
  } catch (err) {
    console.warn('Unable to retrieve Firebase ID token for admin request:', err);
  }

  return fetch(input, {
    ...init,
    headers,
  });
}
