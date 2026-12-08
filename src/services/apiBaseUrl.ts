// Todas as conexões do app devem apontar ao mesmo backend em cada ambiente.
export const apiBaseUrl = import.meta.env.DEV
  ? import.meta.env.VITE_API_URL_DEV
  : import.meta.env.VITE_API_URL_PROD;
