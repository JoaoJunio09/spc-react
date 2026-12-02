import type { AccountCredentials } from "../data/auth/AccountCredentials";
import type { AuthenticatedUser } from "../data/auth/AuthenticatedUser";
import type { CatechistCredentials } from "../data/auth/CatechistCredentials";
import AuthenticationError from "../exceptions/auth/AuthenticationError";
import InternalServerError from "../exceptions/server/InternalServerError";
import api from "./api";

class AuthService {
	BASE_URL: string = '/auth'; 

	public async logout() {
		try {
			await api.post(`${this.BASE_URL}/logout`);
		} catch (err: any) {
			throw new InternalServerError('Não foi possível efetuar logout');
		}
	}

	public async signIn(credentials: AccountCredentials) {
		const URL = `${this.BASE_URL}/sign`;
		try {
			const response = await api.post<AuthenticatedUser>(URL, credentials);
			return response.data;
		}
		catch (err: any) {
			if (err?.response?.status === 403) {
				throw new AuthenticationError('Não foi possível autenticar usuário');
			}

			if (err?.response?.status === 500) {
				throw new InternalServerError('Usuário ou senha inválidos');
			}

			throw err;
		}
	}

	public async byCatechist(credentials: CatechistCredentials) {
		const URL = `${this.BASE_URL}/catechist`;
		try {
			const response = await api.post<AuthenticatedUser>(URL, credentials);
			return response.data;
		}
		catch (err: any) {
			if (err?.response?.status === 403) {
				throw new AuthenticationError('Não foi possível autenticar usuário');
			}

			if (err?.response?.status === 500) {
				throw new InternalServerError('Catequista inválido');
			}

			throw err;
		}
	}
}

export default AuthService;
