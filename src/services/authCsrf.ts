import { type AxiosInstance } from 'axios';
import { getIdentifyRevision } from './authCookieLock';
import { assertCurrentIdentity } from './authRequestConfig';

type PendingCsrf = {
  version: number;
  identifyRevision: string;
  promise: Promise<void>;
};

let csrfRequest: PendingCsrf | null = null;

export function hasCsrfCookie(): boolean {
  return document.cookie.split(';').some(cookie => {
    const value = cookie.trim();
    return value.startsWith('XSRF-TOKEN=') && value.length > 'XSRF-TOKEN='.length;
  });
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
