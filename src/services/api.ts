import axios from "axios";

declare module 'axios' {
	interface InternalAxiosRequestConfig {
		_retry?: boolean;
	}
}

let refreshPromise: Promise<void> | null = null;

const api = axios.create({
	baseURL: import.meta.env.VITE_API_URL_DEV,
	withCredentials: true,
	xsrfCookieName: 'XSRF-TOKEN',
	xsrfHeaderName: 'X-XSRF-TOKEN',
	withXSRFToken: true
});

let csrfRequest: Promise<void> | null = null;

// verifica se possui cookie CSRF
function hasCsrfCookie(): boolean {
	return document.cookie.split(';').some((cookie) => {
		const value = cookie.trim();
		return value.startsWith('XSRF-TOKEN=') && value.length > 'XSRF-TOKEN='.length;
	});
}

// função que garante cookie CSRF
async function ensureCsrfCookie(): Promise<void> {
	// se possuir cookie não faz nada
	if (hasCsrfCookie()) return;

	// se não possuir cookie, servidor cria cria outro
	if (!csrfRequest) {
		csrfRequest = api.get('/auth/csrf').then(() => {
			if (!hasCsrfCookie()) {
				throw new Error('Não foi possível preparar a proteção CSRF. Tente novamente.');
			}
		}).finally(() => {
			csrfRequest = null;
		});
	}

	await csrfRequest;
}

// api intercepta req's que alteram dados
api.interceptors.request.use(async (config) => {
	const method = config.method?.toLowerCase() ?? 'get';
	if (['post', 'put', 'patch', 'delete'].includes(method)) {
		// garante cookie CSRF
		await ensureCsrfCookie();
	}
	// api seta de forma padrão no navegador, não de forma customizada:
	// return config.headers.set('[XSRF-HEADER-NAME]', 'XSRF-VALUE');
	return config;
});

api.interceptors.response.use(
	response => response,
	async error => {
		const status = error.response?.status;
		const originalRequest = error.config;
		const url = originalRequest?.url ?? '';

		if (status === 404) {
			window.location.replace('/notfound');
		}

		const isAuthEndpoint =
			url.includes('/auth/refresh') ||
			url.includes('/auth/catechist') ||
			url.includes('/auth/sign') ||
			url.includes('/auth/csrf') ||
			url.includes('/auth/logout');

		if (
			status !== 401 ||
			!originalRequest ||
			originalRequest._retry ||
			isAuthEndpoint
		) {
			return Promise.reject(error);
		}

		originalRequest._retry = true;

		try {
			if (!refreshPromise) {
				refreshPromise = api
					.post('/auth/refresh')
					.then(() => undefined)
					.finally(() => {
						refreshPromise = null;
					});
			}

			await refreshPromise;
			return await api.request(originalRequest);
		}
		catch (refreshError) {
      if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) {
        window.dispatchEvent(new Event("auth:session-expired"));
      }

      return Promise.reject(refreshError);
    }
	}
)

export default api;