import axios from "axios";
import type { AccountCredentials } from "../data/auth/AccountCredentials";
import type { AuthenticatedUser } from "../data/auth/AuthenticatedUser";
import type { CatechistCredentials } from "../data/auth/CatechistCredentials";
import AuthenticationError from "../exceptions/auth/AuthenticationError";
import InternalServerError from "../exceptions/server/InternalServerError";
import api from "./api";

class AuthService {
	BASE_URL: string = '/auth';

	public async me(): Promise<AuthenticatedUser> {
		const response = await api.get<AuthenticatedUser>(`${this.BASE_URL}/me`);
    return response.data;
	}

	public async logout(): Promise<void> {
		await api.post(`${this.BASE_URL}/logout`, undefined, {
			_authCookiesLockHeld: true
		});
	}

	public async signIn(credentials: AccountCredentials) {
		const URL = `${this.BASE_URL}/sign`;
		try {
			const response = await api.post<AuthenticatedUser>(URL, credentials, {
				_authCookiesLockHeld: true
			});
			return response.data;
		}
		catch (err: unknown) {
			if (axios.isAxiosError(err)) {
				const status = err.response?.status;
			
				if (status === 401) {
					throw new AuthenticationError('Não foi possível autenticar com os dados informados');
				}

				if (status !== undefined && status >= 500) {
					throw new InternalServerError('O servidor não conseguiu concluir o login. Tente novamente');
				}
			}

			throw err;
		}
	}

	public async byCatechist(credentials: CatechistCredentials) {
		const URL = `${this.BASE_URL}/catechist`;
		try {
			const response = await api.post<AuthenticatedUser>(URL, credentials, {
				_authCookiesLockHeld: true
			});
			return response.data;
		}
		catch (err: unknown) {
			if (axios.isAxiosError(err)) {
				const status = err.response?.status;
			
				if (status === 401) {
					throw new AuthenticationError('Não foi possível autenticar com os dados informados');
				}

				if (status !== undefined && status >= 500) {
					throw new InternalServerError('O servidor não conseguiu concluir o login. Tente novamente');
				}
			}

			throw err;
		}
	}
}

export default AuthService;
