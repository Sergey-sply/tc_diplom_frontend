import type { JwtPayload, Role } from '../types/api';

function decodeBase64Url(value: string): string {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
  return atob(padded);
}

export function decodeJwt(token: string): JwtPayload | null {
  try {
    const [, payloadPart] = token.split('.');
    if (!payloadPart) return null;
    return JSON.parse(decodeBase64Url(payloadPart)) as JwtPayload;
  } catch {
    return null;
  }
}

export interface SessionUser {
  id: number;
  roles: Role[];
}

export function getUserFromToken(token: string | null): SessionUser | null {
  if (!token) return null;
  const payload = decodeJwt(token);
  if (!payload?.sub) return null;
  return {
    id: Number(payload.sub),
    roles: payload.roles ?? [],
  };
}

export function hasAnyRole(roles: Role[], allowed: Role[]): boolean {
  return roles.some((role) => allowed.includes(role));
}
