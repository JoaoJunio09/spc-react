import { type AxiosInstance } from 'axios';
import { advanceCookieRevision, getCookieRevision, withAuthCookiesLock } from './authCookieLock';
import { ensureCsrfCookie, readCsrfToken } from './authCsrf';
import { assertCurrentIdentity } from './authRequestConfig';

type PendingRefresh = {
  version: number;
  identifyRevision: string;
  cookieRevision: string;
  promise: Promise<void>;
};

let refreshRequest: PendingRefresh | null = null;

// Compartilha a tentativa dentro da aba. O Web Lock e a revisão de cookie
// impedem que outra aba reutilize o refresh token já rotacionado.
export function refreshTokens(
  version: number,
  identifyRevision: string,
  cookieRevision: string,
  transport: AxiosInstance
): Promise<void> {
  if (
    refreshRequest?.version === version &&
    refreshRequest.identifyRevision === identifyRevision &&
    refreshRequest.cookieRevision === cookieRevision
  ) {
    return refreshRequest.promise;
  }

  const pending: PendingRefresh = {
    version,
    identifyRevision,
    cookieRevision,
    promise: withAuthCookiesLock(version, async () => {
      assertCurrentIdentity(version, identifyRevision);
      if (cookieRevision !== getCookieRevision()) return;

      await ensureCsrfCookie(version, transport);
      assertCurrentIdentity(version, identifyRevision);
      const csrf = readCsrfToken();
      if (!csrf) throw new Error('Token CSRF indisponível.');
      await transport.post('/auth/refresh', undefined, {
        headers: { 'X-XSRF-TOKEN': csrf }
      });
      advanceCookieRevision();
    })
  };

  pending.promise = pending.promise.finally(() => {
    if (refreshRequest === pending) refreshRequest = null;
  });
  refreshRequest = pending;
  return pending.promise;
}
