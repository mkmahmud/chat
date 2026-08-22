import { getToken } from '@/lib/auth/token';

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  'https://frontend-task-chatapp.onrender.com/api';

/**
 * Typed API error thrown on non-ok responses.
 * Extracts `{ error: { message, code } }` from the response body when available.
 */
export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

function buildHeaders(extra?: HeadersInit): Headers {
  const headers = new Headers({
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...Object.fromEntries(new Headers(extra).entries()),
  });

  const token = getToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return headers;
}

async function parseErrorResponse(
  res: Response,
): Promise<{ message: string; code: string }> {
  try {
    const body = await res.json();
    if (body?.error?.message) {
      return {
        message: body.error.message,
        code: body.error.code ?? 'UNKNOWN_ERROR',
      };
    }
  } catch {
    // Response body is not JSON — fall through to default
  }

  return {
    message: res.statusText || 'An unexpected error occurred',
    code: 'UNKNOWN_ERROR',
  };
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  options?: RequestInit,
): Promise<T> {
  const url = `${BASE_URL}${path}`;

  const res = await fetch(url, {
    method,
    headers: buildHeaders(options?.headers),
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...options,
    // Ensure our headers win over anything spread from `options`
  });

  if (!res.ok) {
    const { message, code } = await parseErrorResponse(res);
    throw new ApiError(message, code, res.status);
  }

  // 204 No Content — nothing to parse
  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Public API client
// ---------------------------------------------------------------------------

export const apiClient = {
  get<T>(path: string, options?: RequestInit): Promise<T> {
    return request<T>('GET', path, undefined, options);
  },

  post<T>(path: string, body?: unknown, options?: RequestInit): Promise<T> {
    return request<T>('POST', path, body, options);
  },

  patch<T>(path: string, body?: unknown, options?: RequestInit): Promise<T> {
    return request<T>('PATCH', path, body, options);
  },

  delete<T>(path: string, options?: RequestInit): Promise<T> {
    return request<T>('DELETE', path, undefined, options);
  },
};
