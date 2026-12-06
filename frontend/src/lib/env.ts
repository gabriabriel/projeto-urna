const DEFAULT_API_URL = 'http://localhost:8080';

function normalizeBaseUrl(value: string | undefined): string {
  const url = (value ?? '').trim();
  if (!url) {
    return DEFAULT_API_URL;
  }
  return url.replace(/\/+$/, '');
}

/**
 * Configurações de ambiente do app.
 *
 * VITE_API_URL é lida em tempo de build. Para o APK, gere com:
 *   VITE_API_URL=http://<IP-DA-MAQUINA>:8080 npm run build
 */
export const env = {
  apiUrl: normalizeBaseUrl(import.meta.env.VITE_API_URL),
  isDev: import.meta.env.DEV,
} as const;
