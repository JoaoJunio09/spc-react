import axios, { type AxiosInstance } from 'axios';
import { getCookieRevision, getIdentifyRevision, withAuthCookiesLock } from './authCookieLock';
import { ensureCsrfCookie, readCsrfToken } from './authCsrf';
import { assertCurrentIdentity } from './authRequestConfig';
import { getAuthVersion } from './authVersion';

const unsafeMethods = new Set(['post', 'put', 'patch', 'delete']);

export function installAuthRequestHandling(api: AxiosInstance, authTransport: AxiosInstance): void {
  api.interceptors.request.use(config => {
    config._authVersion ??= getAuthVersion();
    config._cookieRevision ??= getCookieRevision();
    config._identifyRevision ??= getIdentifyRevision();
    assertCurrentIdentity(config._authVersion, config._identifyRevision);
    return config;
  });

  // O bloqueio cobre envio e resposta com Set-Cookie. Um interceptor de
  // requisição sozinho o soltaria antes de o navegador aplicar o cookie.
  const originalAdapter = axios.getAdapter(api.defaults.adapter);
  api.defaults.adapter = async config => {
    if (!unsafeMethods.has(config.method?.toLowerCase() ?? 'get')) {
      return originalAdapter(config);
    }

    const version = config._authVersion;
    const identifyRevision = config._identifyRevision;
    if (version === undefined || identifyRevision === undefined) {
      throw new axios.CanceledError('Requisição sem identificação de autenticação.');
    }

    const send = async () => {
      assertCurrentIdentity(version, identifyRevision);
      await ensureCsrfCookie(version, authTransport);
      assertCurrentIdentity(version, identifyRevision);
      const csrf = readCsrfToken();
      if (!csrf) throw new Error('Token CSRF indisponível.');
      config.headers.set('X-XSRF-TOKEN', csrf);
      return originalAdapter(config);
    };

    // Login e logout já mantêm o mesmo bloqueio no AuthProvider.
    if (config._authCookiesLockHeld) return send();
    return withAuthCookiesLock(version, send);
  };
}
