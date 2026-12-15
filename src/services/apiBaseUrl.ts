// Em produção, a Vercel encaminha /api, /auth e /ws para o backend.
export const apiBaseUrl = import.meta.env.DEV
  ? import.meta.env.VITE_API_URL_DEV
  : '';
