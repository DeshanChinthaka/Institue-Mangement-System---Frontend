// [NEW FILE] src/api/client.ts
// Central HTTP client: base URL, Bearer token, refresh-on-401, unwrapping of
// the backend's { success, message, data } envelope.

const BASE_URL: string =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? 'http://localhost:8080/api/v1';

export interface AuthUserDTO {
  id: string;
  name: string;
  email: string;
  role: 'institute' | 'teacher' | 'student' | 'parent';
  avatar: string | null;
  phone?: string;
  instituteName?: string;
  department?: string;
  studentId?: string;
  grade?: string;
  parentOf?: string[];
}

export interface AuthPayload {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUserDTO;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// Access token is kept in memory only. The refresh token lives in an HttpOnly cookie.
let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

// Called when a refresh fails, so the store can log the user out.
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: () => void) => {
  onUnauthorized = fn;
};

// One shared in-flight refresh. Important: the backend rotates refresh tokens, and React
// StrictMode runs effects twice in dev, so two parallel refreshes would invalidate each other.
let refreshPromise: Promise<AuthPayload> | null = null;
export const refreshSession = (): Promise<AuthPayload> => {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const res = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include', // sends the HttpOnly refreshToken cookie
      });
      const body = (await res.json().catch(() => null)) as ApiEnvelope<AuthPayload> | null;
      if (!res.ok || !body?.success) {
        throw new ApiError(body?.message ?? 'Session expired', res.status);
      }
      accessToken = body.data.accessToken;
      return body.data;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown; // JSON-serialised unless it is FormData
  skipAuthRetry?: boolean;
}

async function rawRequest(path: string, opts: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = {};
  let body: BodyInit | undefined;

  if (opts.body instanceof FormData) {
    body = opts.body; // browser sets the multipart boundary itself
  } else if (opts.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(opts.body);
  }
  if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`;

  return fetch(`${BASE_URL}${path}`, {
    method: opts.method ?? 'GET',
    headers,
    body,
    credentials: 'include',
  });
}

async function send(path: string, opts: RequestOptions): Promise<Response> {
  let res = await rawRequest(path, opts);
  if (res.status === 401 && !opts.skipAuthRetry && !path.startsWith('/auth/')) {
    try {
      await refreshSession();
      res = await rawRequest(path, opts); // retry once with the new token
    } catch {
      onUnauthorized?.();
    }
  }
  return res;
}

/** JSON request. Returns the `data` field of the backend's ApiResponse. */
export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const res = await send(path, opts);
  const json = (await res.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!res.ok || !json?.success) {
    throw new ApiError(json?.message ?? `Request failed (${res.status})`, res.status);
  }
  return json.data;
}

/** [ADDED] Fetch a binary response (e.g. the QR code PNG) with the login token and return it as a Blob. */
export async function requestBlob(path: string, opts: RequestOptions = {}): Promise<Blob> {
  const res = await send(path, opts);
  if (!res.ok) {
    const json = (await res.json().catch(() => null)) as ApiEnvelope<unknown> | null;
    throw new ApiError(json?.message ?? `Request failed (${res.status})`, res.status);
  }
  return res.blob();
}

/** Download a binary response (PDF receipt, report card) and trigger a browser save. */
export async function download(path: string, filename: string, opts: RequestOptions = {}) {
  const res = await send(path, opts);
  if (!res.ok) throw new ApiError(`Download failed (${res.status})`, res.status);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const errorMessage = (e: unknown): string =>
  e instanceof Error ? e.message : 'Something went wrong';
