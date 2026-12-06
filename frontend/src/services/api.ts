import { Preferences } from '@capacitor/preferences';
import type { AxiosError } from 'axios';
import axios from 'axios';

import { env } from '../lib/env';

export const TOKEN_STORAGE_KEY = 'urna.token';

/**
 * Cliente HTTP único da aplicação.
 * - baseURL vem de VITE_API_URL
 * - injeta o JWT (Bearer) automaticamente
 * - normaliza os erros da API (ErrorResponse do Spring Boot)
 */
export const api = axios.create({
  baseURL: env.apiUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export async function getToken(): Promise<string | null> {
  const { value } = await Preferences.get({ key: TOKEN_STORAGE_KEY });
  return value ?? null;
}

export async function setToken(token: string | null): Promise<void> {
  if (token) {
    await Preferences.set({ key: TOKEN_STORAGE_KEY, value: token });
    return;
  }
  await Preferences.remove({ key: TOKEN_STORAGE_KEY });
}

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

/** Registra o callback chamado quando a API responde 401 (token expirado/inválido). */
export function onUnauthorized(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

export interface ApiError {
  status: number | null;
  message: string;
  details?: unknown;
}

interface ErrorResponseBody {
  erro?: string;
  mensagem?: string;
  detalhes?: unknown;
}

function normalizeError(error: unknown): ApiError {
  if (axios.isAxiosError(error)) {
    const response = error.response;
    if (response) {
      const body = response.data as ErrorResponseBody | undefined;
      return {
        status: response.status,
        message: body?.mensagem ?? body?.erro ?? `Erro ${response.status} ao chamar a API.`,
        details: body?.detalhes,
      };
    }
    return {
      status: null,
      message: 'Não foi possível falar com a API. Verifique sua conexão e se o back-end está no ar.',
    };
  }

  return {
    status: null,
    message: error instanceof Error ? error.message : 'Erro inesperado.',
  };
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const normalized = normalizeError(error);
    if (normalized.status === 401) {
      unauthorizedHandler?.();
    }
    return Promise.reject(normalized);
  },
);

export function isApiError(value: unknown): value is ApiError {
  return typeof value === 'object' && value !== null && 'status' in value && 'message' in value;
}

export function apiErrorMessage(error: unknown): string {
  return isApiError(error) ? error.message : 'Erro inesperado.';
}
