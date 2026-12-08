import { type AxiosInstance } from 'axios';
import { getCookieRevision, getIdentifyRevision } from './authCookieLock';
import { assertCurrentIdentity } from './authRequestConfig';

type PendingCsrf = {
  version: number;
  identifyRevision: string;
  promise: Promise<void>;
};

let csrfRequest: PendingCsrf | null = null;
let csrfFromResponse: { token: string; cookieRevision: string } | null = null;

export function readCsrfCookie(): string | null {
  for (const cookie of document.cookie.split(';')) {
    const value = cookie.trim();
    if (value.startsWith('XSRF-TOKEN=')) {
      return value.slice('XSRF-TOKEN='.length) || null;
    }
  }
  return null;
}

export function readCsrfToken(): string | null {
  // Se app e API compartilharem o domínio do cookie, o valor fica legível aqui.
  const cookie = readCsrfCookie();
  if (cookie) return cookie;

  // Em domínios separados, o React só pode ler a resposta de /auth/csrf.
  return csrfFromResponse?.cookieRevision === getCookieRevision()
    ? csrfFromResponse.token
    : null;
}

export async function ensureCsrfCookie(
  version: number,
  transport: AxiosInstance
): Promise<void> {
  const identifyRevision = getIdentifyRevision();
  assertCurrentIdentity(version, identifyRevision);
  if (readCsrfToken()) return;

  if (
    !csrfRequest ||
    csrfRequest.version !== version ||
    csrfRequest.identifyRevision !== identifyRevision
  ) {
    const pending: PendingCsrf = {
      version,
      identifyRevision,
      promise: transport.get<{ token: string }>('/auth/csrf').then(response => {
        assertCurrentIdentity(version, identifyRevision);
        const token = response.data?.token;
        if (typeof token !== 'string' || !token) {
          throw new Error('O servidor não retornou um token CSRF válido.');
        }
        csrfFromResponse = { token, cookieRevision: getCookieRevision() };
        if (!readCsrfToken()) {
          throw new Error('Não foi possível preparar a proteção CSRF. Tente novamente.');
        }
      })
    };

    pending.promise = pending.promise.finally(() => {
      if (csrfRequest === pending) csrfRequest = null;
    });
    csrfRequest = pending;
  }

  await csrfRequest.promise;
}
