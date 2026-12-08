import { type AxiosInstance } from 'axios';
import { getIdentifyRevision } from './authCookieLock';
import { assertCurrentIdentity } from './authRequestConfig';

type PendingCsrf = {
  version: number;
  identifyRevision: string;
  promise: Promise<void>;
};

let csrfRequest: PendingCsrf | null = null;

export function readCsrfCookie(): string | null {
  for (const cookie of document.cookie.split(';')) {
    const value = cookie.trim();
    if (value.startsWith('XSRF-TOKEN=')) {
      return value.slice('XSRF-TOKEN='.length) || null;
    }
  }
  return null;
}

export function hasCsrfCookie(): boolean {
  return readCsrfCookie() !== null;
}

export async function ensureCsrfCookie(
  version: number,
  transport: AxiosInstance
): Promise<void> {
  const identifyRevision = getIdentifyRevision();
  assertCurrentIdentity(version, identifyRevision);
  if (hasCsrfCookie()) return;

  if (
    !csrfRequest ||
    csrfRequest.version !== version ||
    csrfRequest.identifyRevision !== identifyRevision
  ) {
    const pending: PendingCsrf = {
      version,
      identifyRevision,
      promise: transport.get('/auth/csrf').then(() => {
        assertCurrentIdentity(version, identifyRevision);
        if (!hasCsrfCookie()) {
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
