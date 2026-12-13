const BASE_URL = `${import.meta.env.VITE_API_URL ?? ''}/api`;
const TOKEN_KEY = 'encore.token';

let clockOffset = 0;

export const serverNow = () => Date.now() + clockOffset;

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY)
};

export class ApiError extends Error {
  constructor(status, body = {}) {
    super(body.message ?? 'Something went wrong');
    this.status = status;
    this.code = body.code;
    this.fields = body.fields ?? {};
    this.details = body;
  }
}

export async function request(path, { method = 'GET', body, signal, headers = {} } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  const forwardAbort = () => controller.abort();
  signal?.addEventListener('abort', forwardAbort);
  const token = tokenStore.get();

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      method,
      signal: controller.signal,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
        ...headers
      },
      body: body && JSON.stringify(body)
    });
    const serverTime = Number(response.headers.get('X-Server-Time'));
    if (serverTime) clockOffset = serverTime - Date.now();

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401 && token && !path.startsWith('/auth/login')) {
        window.dispatchEvent(new Event('session-expired'));
      }
      throw new ApiError(response.status, data.error);
    }
    return data;
  } catch (error) {
    if (error instanceof ApiError || signal?.aborted) throw error;
    throw new ApiError(0, { message: 'Cannot reach the server. Check your connection and try again' });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', forwardAbort);
  }
}
