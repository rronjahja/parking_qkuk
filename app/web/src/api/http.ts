/** Minimal fetch wrapper: JSON handling, OData unwrapping, basic-auth header.
 *  Mocked auth (dev) and XSUAA (production) both ride on the Authorization header,
 *  so the rest of the app never needs to know which one is active. */

let authHeader: string | null = null;

export function setAuth(user: string, password: string): void {
  authHeader = 'Basic ' + btoa(`${user}:${password}`);
}

export function clearAuth(): void {
  authHeader = null;
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
  };
  if (authHeader) headers.Authorization = authHeader;

  const res = await fetch(path, { ...init, headers });
  if (!res.ok) throw new ApiError(res.status, `${res.status} ${res.statusText}`);
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** OData v4 collections arrive as `{ value: [...] }`. */
export async function requestList<T>(path: string): Promise<T[]> {
  const body = await request<{ value: T[] }>(path);
  return body.value;
}
