import axios from 'axios';
import { getIdentifyRevision } from './authCookieLock';
import { getAuthVersion } from './authVersion';

declare module 'axios' {
  interface AxiosRequestConfig {
    _retry?: boolean;
    _authVersion?: number;
    _cookieRevision?: string;
    _identifyRevision?: string;
    _authCookiesLockHeld?: boolean;
  }
}

export function assertCurrentIdentity(version: number, identifyRevision: string): void {
  if (version !== getAuthVersion() || identifyRevision !== getIdentifyRevision()) {
    throw new axios.CanceledError('A autenticação mudou durante a requisição.');
  }
}
