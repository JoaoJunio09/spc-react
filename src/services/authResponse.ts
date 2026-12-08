import axios, { type AxiosError, type AxiosInstance } from 'axios';
import {
  getCookieRevision,
  publishSessionExpired,
  withAuthCookiesLock
} from './authCookieLock';
import { refreshTokens } from './authRefresh';
import { assertCurrentIdentity } from './authRequestConfig';

const authEndpoints = [
  '/auth/refresh', '/auth/catechist', '/auth/sign', '/auth/csrf', '/auth/logout'
];

export function installAuthResponseHandling(api: AxiosInstance, authTransport: AxiosInstance): void {
  api.interceptors.response.use(
    response => {
      const { _authVersion: version, _identifyRevision: identity } = response.config;
      if (version === undefined || identity === undefined) {
        throw new axios.CanceledError('Resposta sem identificação de autenticação.');
      }
      assertCurrentIdentity(version, identity);
      return response;
    },
    async (error: unknown) => {
      if (axios.isCancel(error) || !axios.isAxiosError(error)) throw error;

      const request = error.config;
      const version = request?._authVersion;
      const identity = request?._identifyRevision;
      if (!request || version === undefined || identity === undefined) throw error;
      assertCurrentIdentity(version, identity);

      const status = error.response?.status;
      if (status === 404) window.location.replace('/notfound');

      if (
        status !== 401 ||
        request._retry ||
        authEndpoints.some(endpoint => (request.url ?? '').includes(endpoint))
      ) throw error;

      request._retry = true;
      const cookieRevision = request._cookieRevision;
      if (cookieRevision === undefined) {
        throw new axios.CanceledError('Requisição sem revisão de autenticação.');
      }

      let refreshCompleted = false;
      try {
        await refreshTokens(version, identity, cookieRevision, authTransport);
        refreshCompleted = true;
        assertCurrentIdentity(version, identity);
        return await api.request(request);
      } catch (refreshError) {
        assertCurrentIdentity(version, identity);

        // Um 401 da requisição repetida não indica falha do refresh.
        if (!refreshCompleted && isUnauthorized(refreshError)) {
          const expired = await withAuthCookiesLock(version, async () => {
            assertCurrentIdentity(version, identity);
            if (cookieRevision !== getCookieRevision()) return false;
            publishSessionExpired(identity, cookieRevision);
            return true;
          });

          if (!expired) return api.request(request);
          // O evento storage só é entregue às outras abas.
          window.dispatchEvent(new Event('auth:session-expired'));
        }

        throw refreshError;
      }
    }
  );
}

function isUnauthorized(error: unknown): error is AxiosError {
  return axios.isAxiosError(error) && error.response?.status === 401;
}
