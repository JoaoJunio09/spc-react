import axios from 'axios';
import { installAuthRequestHandling } from './auth/authRequest';
import { installAuthResponseHandling } from './auth/authResponse';
import { apiBaseUrl } from './apiBaseUrl';

// A instância auxiliar não usa o interceptor de resposta: um 401 no refresh
// precisa chegar ao fluxo que encerra a sessão, sem iniciar outro refresh.
const browserOptions = {
  baseURL: apiBaseUrl,
  withCredentials: true,
  xsrfCookieName: 'XSRF-TOKEN',
  xsrfHeaderName: 'X-XSRF-TOKEN',
  withXSRFToken: true
};

const api = axios.create(browserOptions);
const authTransport = axios.create(browserOptions);

installAuthRequestHandling(api, authTransport);
installAuthResponseHandling(api, authTransport);

export default api;
