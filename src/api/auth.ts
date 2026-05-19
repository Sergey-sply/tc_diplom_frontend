import { API_BASE_URL } from '../config';
import { getDeviceId } from '../lib/device';
import { apiRequest } from './http';
import type { AuthResponse, LoginRequest, SignUpRequest } from '../types/api';

let refreshPromise: Promise<AuthResponse | null> | null = null;

function parseRefreshResponse(response: Response): Promise<AuthResponse> {
  return response.json() as Promise<AuthResponse>;
}

export function signIn(payload: LoginRequest) {
  return apiRequest<AuthResponse>('/auth/signin', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function signUp(payload: SignUpRequest) {
  return apiRequest<AuthResponse>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function refreshTokens(): Promise<AuthResponse | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = fetch(`${API_BASE_URL}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'X-Device-ID': getDeviceId(),
    },
  })
    .then(async (response) => {
      if (response.status === 401) {
        return null;
      }

      if (!response.ok) {
        let detail = 'Не удалось обновить сессию';
        try {
          const payload = await response.json();
          if (typeof payload?.detail === 'string') {
            detail = payload.detail;
          }
        } catch {
          // ignore parse error
        }
        throw new Error(detail);
      }

      return parseRefreshResponse(response);
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
}

export function logout() {
  return apiRequest<{ result: string }>('/auth/logout', {
    method: 'POST',
    auth: true,
  });
}

export function logoutAll() {
  return apiRequest<AuthResponse>('/auth/logout-all', {
    method: 'POST',
    auth: true,
  });
}
