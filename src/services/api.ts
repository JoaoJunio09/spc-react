import axios from "axios";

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
	(response) => response,
	(error) => {
		const status = error.response?.status;

		switch (status) {
			case 403:
				window.location.replace('/unauthorized');
				break;
			case 404:
				window.location.replace('/notfound');
				break;
		}

		return Promise.reject(error);
	}
)

export default api;
