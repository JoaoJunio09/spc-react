import { isAxiosError } from "axios";

export function getErrorMessage(error: unknown, fallback = 'Ocorreu um erro inesperado.') {
	if (isAxiosError(error)) {
		const data = error.response?.data;

		if (typeof data === 'string' && data) return data;
		if (data?.message) return data.message;
		if (data?.error) return data.error;

		if (!error.response) return 'Não foi possível conectar ao servidor. Verifique sua conexão.';
	}

	if (error instanceof Error && error.message) return error.message;

	return fallback;
}