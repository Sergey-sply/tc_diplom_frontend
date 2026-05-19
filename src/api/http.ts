import { API_BASE_URL } from '../config';
import { getDeviceId } from '../lib/device';

export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail);
    this.status = status;
    this.detail = detail;
  }
}

export interface RequestOptions extends RequestInit {
  auth?: boolean;
  retryOnAuthError?: boolean;
}

type RefreshHandler = () => Promise<string | null>;
type UnauthorizedHandler = () => void;

let accessToken: string | null = null;
let refreshHandler: RefreshHandler | null = null;
let unauthorizedHandler: UnauthorizedHandler | null = null;
let refreshPromise: Promise<string | null> | null = null;

export function configureApiAuth(options: {
  refresh: RefreshHandler;
  onUnauthorized: UnauthorizedHandler;
}) {
  refreshHandler = options.refresh;
  unauthorizedHandler = options.onUnauthorized;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    return (await response.json()) as T;
  }

  return (await response.text()) as T;
}

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshHandler) {
    return null;
  }

  if (!refreshPromise) {
    refreshPromise = refreshHandler().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { auth = false, retryOnAuthError = auth, headers, ...rest } = options;

  const requestHeaders = new Headers(headers ?? {});
  requestHeaders.set('X-Device-ID', getDeviceId());

  if (auth && accessToken) {
    requestHeaders.set('Authorization', `Bearer ${accessToken}`);
  }

  if (!(rest.body instanceof FormData) && !requestHeaders.has('Content-Type') && rest.body) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    ...rest,
    headers: requestHeaders,
  });

  if (response.status === 401 && auth && retryOnAuthError) {
    const refreshedToken = await refreshAccessToken();
    if (refreshedToken) {
      return apiRequest<T>(path, { ...options, retryOnAuthError: false });
    }
    unauthorizedHandler?.();
  }

  if (!response.ok) {
    let detail = 'Произошла ошибка';
    try {
      const payload = await parseResponse<{ detail?: string }>(response);
      detail = typeof payload === 'string' ? payload : payload?.detail ?? detail;
    } catch {
      // ignore parse error
    }
    throw new ApiError(response.status, detail);
  }

  return parseResponse<T>(response);
}
