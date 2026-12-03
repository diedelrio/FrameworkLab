/**
 * Cliente de la API de identidad.
 *
 * No hay tokens en JavaScript: la sesion viaja en cookies httpOnly que pone
 * el servidor. Por eso cada peticion manda `credentials: 'include'` y el
 * unico trabajo del cliente es reintentar cuando el access token caduca.
 */

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'
).replace(/\/$/, '');

export interface User {
  id: string;
  email: string;
  name: string | null;
  avatarUrl: string | null;
  emailVerified: boolean;
  hasPassword: boolean;
  createdAt: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors?: string[],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  /** Interno: evita bucles de refresh infinitos. */
  skipRefresh?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, skipRefresh, headers, ...init } = options;

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'No pudimos contactar con el servidor. Revisa tu conexion.',
      0,
    );
  }

  // El access token caduco: se rota una vez y se repite la peticion original.
  if (response.status === 401 && !skipRefresh && path !== '/auth/refresh') {
    const renewed = await refreshSession();
    if (renewed) {
      return request<T>(path, { ...options, skipRefresh: true });
    }
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      (payload as { message?: string } | null)?.message ??
      'Algo salio mal. Intentalo de nuevo.';
    throw new ApiError(
      message,
      response.status,
      (payload as { errors?: string[] } | null)?.errors,
    );
  }

  return payload as T;
}

/** Devuelve true si la sesion sigue viva tras rotar el refresh token. */
async function refreshSession(): Promise<boolean> {
  try {
    await request<{ user: User }>('/auth/refresh', {
      method: 'POST',
      skipRefresh: true,
    });
    return true;
  } catch {
    return false;
  }
}

export const api = {
  /** Que proveedores sociales tiene configurados este servidor. */
  providers: () => request<{ google: boolean }>('/auth/providers'),

  register: (body: { name?: string; email: string; password: string }) =>
    request<{ user: User }>('/auth/register', { method: 'POST', body }),

  login: (body: { email: string; password: string }) =>
    request<{ user: User }>('/auth/login', { method: 'POST', body }),

  logout: () => request<void>('/auth/logout', { method: 'POST' }),

  /** Revoca todas las sesiones del usuario, no solo la del dispositivo actual. */
  logoutAll: () => request<void>('/auth/logout-all', { method: 'POST' }),

  me: () => request<User>('/auth/me'),

  refresh: refreshSession,

  forgotPassword: (body: { email: string }) =>
    request<{ message: string }>('/auth/forgot-password', { method: 'POST', body }),

  resetPassword: (body: { token: string; password: string }) =>
    request<{ message: string }>('/auth/reset-password', { method: 'POST', body }),

  /**
   * El flujo de Google es una navegacion completa, no un fetch: el navegador
   * debe ir a Google y volver al callback que fija las cookies.
   */
  googleUrl: () => `${API_URL}/auth/google`,
};
