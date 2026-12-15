export type ApiResponse = { status: number; data: unknown };
type Send = (url: string, init: RequestInit) => Promise<Response>;
type Options = { token?: string; signal?: AbortSignal };
export class TransportError extends Error {
  readonly kind: 'offline' | 'timeout' | 'cancelled' | 'invalid-response';
  constructor(kind: TransportError['kind']) {
    super(kind); this.kind = kind;
    this.name = 'TransportError';
  }
}

/** Use a trusted base URL from app configuration, never an API response. */
export function createApi(origin: string, send: Send = fetch, timeoutMs = 15000) {
  const base = new URL(origin);
  if (base.protocol !== 'https:' || base.username || base.password ||
      base.pathname !== '/' || base.search || base.hash) {
    throw new Error('Expected an HTTPS origin');
  }

  async function request(
    method: 'GET' | 'POST' | 'PATCH' | 'DELETE',
    path: string,
    body?: unknown,
    options: Options = {},
  ): Promise<ApiResponse> {
    const url = new URL(path, base);
    if (!path.startsWith('/api/') || url.origin !== base.origin ||
        !url.pathname.startsWith('/api/') || url.hash || path.includes('\\')) {
      throw new Error('Expected a relative API path');
    }
    const headers: Record<string, string> = { Accept: 'application/json' };
    const multipart = body instanceof FormData;
    if (!multipart && body !== undefined) headers['Content-Type'] = 'application/json';
    if (options.token) headers.Authorization = 'Bearer ' + options.token;
    const serialized = multipart ? body : body === undefined ? undefined : JSON.stringify(body);
    if (options.signal?.aborted) throw new TransportError('cancelled');
    const controller = new AbortController();
    const cancel = () => controller.abort();
    options.signal?.addEventListener('abort', cancel);
    const timer = setTimeout(cancel, multipart ? Math.max(timeoutMs, 90000) : timeoutMs);
    try {
      const response = await send(url.href, {
        method, headers, body: serialized, signal: controller.signal,
        credentials: 'omit', redirect: 'error',
      });
      const text = await response.text();
      if (controller.signal.aborted) throw new Error();
      let data: unknown = null;
      if (text.trim()) {
        try { data = JSON.parse(text); }
        catch {
          if (response.ok) throw new TransportError('invalid-response');
        }
      }
      return { status: response.status, data };
    } catch (error) {
      if (error instanceof TransportError) throw error;
      if (options.signal?.aborted) throw new TransportError('cancelled');
      throw new TransportError(controller.signal.aborted ? 'timeout' : 'offline');
    } finally {
      clearTimeout(timer);
      options.signal?.removeEventListener('abort', cancel);
    }
  }

  return {
    get: (path: string, options?: Options) => request('GET', path, undefined, options),
    post: (path: string, body: unknown, options?: Options) => request('POST', path, body, options),
    patch: (path: string, body: unknown, options?: Options) => request('PATCH', path, body, options),
    delete: (path: string, options?: Options) => request('DELETE', path, undefined, options),
  };
}
