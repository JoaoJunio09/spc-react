import axios from "axios";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import type { AccountCredentials } from "../data/auth/AccountCredentials";
import type { AuthenticatedUser } from "../data/auth/AuthenticatedUser";
import type { CatechistCredentials } from "../data/auth/CatechistCredentials";
import AuthService from "../services/AuthService";
import { advanceAuthVersion, getAuthVersion } from "../services/auth/authVersion";
import {
	advanceCookieRevision,
	advanceIdentifyRevision,
	getIdentifyRevision,
	IDENTIFY_REVISION_KEY,
	isCurrentSessionExpiredNotice,
	SESSION_EXPIRED_KEY,
	withAuthCookiesLock
} from "../services/auth/authCookieLock";
import { useQueryClient } from "@tanstack/react-query";
import { AuthContext } from './authContextValue';

type AuthProviderProps = {
	children: ReactNode
}

function isTransientAuthError(error: unknown): boolean {
	return axios.isAxiosError(error) &&
		(error.response === undefined || [502, 503, 504].includes(error.response.status));
}

export function AuthProvider({ children }: AuthProviderProps) {
	const [auth, setAuth] = useState<AuthenticatedUser | null>(null);
	const [loadingAuth, setLoadingAuth] = useState(true);
	const [authError, setAuthError] = useState<string | null>(null);

	const username = auth?.username ?? null;
	const fullName = auth?.fullName ?? null;

	const authService = useMemo(() => new AuthService(), []);
	const queryClient = useQueryClient();

	const navigate = useNavigate();

	async function authenticate(
		performLogin: () => Promise<unknown>
	): Promise<AuthenticatedUser> {
		const version = advanceAuthVersion();

		setAuthError(null);

		function assertCurrent() {
			if (version !== getAuthVersion()) {
				throw new axios.CanceledError('Operação de autenticação substituída');
			}
		}

		try {
			await withAuthCookiesLock(version, async () => {
				// O bloqueio cobre a requisição e sua resposta com Set-Cookie
				await performLogin();

				// Avisa às outras abas que os cookies mudaram
				advanceCookieRevision();
				advanceIdentifyRevision();
			});

			assertCurrent();
			queryClient.clear();

			const user = await authService.me();
			assertCurrent();

			setAuth(user);
			setAuthError(null);
			navigate('/inicio');

			return user;
		}
		catch (err) {
			assertCurrent();
			throw err;
		}
		finally {
			if (version === getAuthVersion()) {
				setLoadingAuth(false);
			}
		}
	}

	async function signIn(credentials: AccountCredentials) {
		await authenticate(() => authService.signIn(credentials));
	}

	async function signInCatechist(credentials: CatechistCredentials) {
		return await authenticate(() => authService.byCatechist(credentials));
	}

	async function logout() {
		const version = advanceAuthVersion();

		function assertCurrent() {
			if (version !== getAuthVersion()) {
				throw new axios.CanceledError('Operação de logout substituída');
			}
		}

		try {
			await withAuthCookiesLock(version, async () => {
				await authService.logout();
				advanceCookieRevision();
				advanceIdentifyRevision();
			});

			assertCurrent();
			queryClient.clear();

			sessionStorage.removeItem('authenticatedUser');
			sessionStorage.removeItem('communityOrParish');
			sessionStorage.removeItem('catechist');

			setAuth(null);
			setAuthError(null);
			navigate('/', { replace: true });
		}
		catch (err) {
			assertCurrent();
			throw err;
		}
		finally {
			if (version === getAuthVersion()) {
				setLoadingAuth(false);
			}
		}
	}

	function hasRole(role: string): boolean {
		if (!auth) {
			return false;
		}
		return auth.roles.includes(role);
	}

	useEffect(() => {
    let active = true;
		const version = getAuthVersion();

		function isCurrent() {
			return active && version === getAuthVersion();
		}

    async function loadAuthenticatedUser() {
			if (!isCurrent()) return;

			try {
				for (let attempt = 0; attempt < 6; attempt += 1) {
					try {
						const user = await authService.me();
						if (!isCurrent()) return;
						setAuth(user);
						return;
					} catch (error: unknown) {
						if (!isCurrent()) return;
						if (!isTransientAuthError(error) || attempt === 5) throw error;
						await new Promise<void>(resolve => window.setTimeout(resolve, 5000));
					}
				}
			} catch (error: unknown) {
				if (!isCurrent()) return;

				if (!active) return;

				if (axios.isAxiosError(error) && error.response?.status === 401) {
					setAuth(null);
				} else {
					setAuthError('Não foi possível verificar sua autenticação.');
				}
			} finally {
				if (isCurrent()) {
					setLoadingAuth(false);
				}
			}
    }

    const timeoutId = window.setTimeout(() => {
			void loadAuthenticatedUser();
    }, 2000);

    return () => {
			active = false;
			window.clearTimeout(timeoutId);
    };
	}, [authService]);

	useEffect(() => {
		function handleSessionExpired() {
			advanceAuthVersion();
			queryClient.clear();
			setAuth(null);
			setAuthError(null);
			setLoadingAuth(false);

			sessionStorage.removeItem('authenticatedUser');
			sessionStorage.removeItem('communityOrParish');
			sessionStorage.removeItem('catechist');

			// Evita redirecionar quem já estava sem autenticação,
			// por exemplo durante a verificação inicial de /auth/me.
			if (auth !== null) {
				navigate('/', { replace: true });
			}
		}

		window.addEventListener(
			'auth:session-expired',
			handleSessionExpired
		);

		return () => {
			window.removeEventListener(
				'auth:session-expired',
				handleSessionExpired
			);
		};
	}, [auth, navigate, queryClient]);

	useEffect(() => {
		function handleIdentifyChange(event: StorageEvent) {
			// O evento storage ocorre nas outras abas, não na que gravou.
			if (event.key === SESSION_EXPIRED_KEY) {
				if (isCurrentSessionExpiredNotice(event.newValue)) {
					window.dispatchEvent(new Event('auth:session-expired'));
				}
				return;
			}

			if (event.key !== IDENTIFY_REVISION_KEY) return;

			const version = advanceAuthVersion();
			const identifyRevision = getIdentifyRevision();

			// Remove imediatamente a identidade antiga da interface.
			setAuth(null);
			setAuthError(null);
			setLoadingAuth(true);

			// Limpa dados de API em memória; não apaga o IndexedDB offline;
			queryClient.clear();

			void authService.me()
				.then(user => {
					if (
						version !== getAuthVersion() ||
						identifyRevision !== getIdentifyRevision()
					) return;

					setAuth(user);
					setAuthError(null);
				})
				.catch(err => {
					if (
						version !== getAuthVersion() ||
						identifyRevision !== getIdentifyRevision()
					) return;

					if (axios.isAxiosError(err) && err.response?.status === 401) {
						setAuth(null);
						setAuthError(null);
					}
					else {
						setAuthError('Não foi possível verificar sua autenticação');
					}
				})
				.finally(() => {
					if (
						version === getAuthVersion() &&
						identifyRevision === getIdentifyRevision()
					) {
						setLoadingAuth(false);
					}
				});
		}

		window.addEventListener('storage', handleIdentifyChange);

		return () => {
			window.removeEventListener('storage', handleIdentifyChange);
		}
	}, [authService, queryClient]);

	return (
		<AuthContext
			value={{
				auth,
				loadingAuth,
				authError,
				username,
				fullName,
				isAuthenticated: auth !== null,
				signIn,
				signInCatechist,
				logout,
				hasRole
			}}
		>
			{children}
		</AuthContext>
	)
}
