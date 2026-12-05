import axios from "axios";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import type { AccountCredentials } from "../data/auth/AccountCredentials";
import type { AuthenticatedUser } from "../data/auth/AuthenticatedUser";
import type { CatechistCredentials } from "../data/auth/CatechistCredentials";
import AuthService from "../services/AuthService";
import { useReactToPrint } from "react-to-print";

type AuthContextType = {
	auth: AuthenticatedUser | null;

	loadingAuth: boolean;

	authError: string | null;

	username: string | null;

	fullName: string | null;

	isAuthenticated: boolean;

	signIn(
		credentials: AccountCredentials
	): Promise<void>;

	signInCatechist(
		credentials: CatechistCredentials
	): Promise<AuthenticatedUser>;

	logout(): Promise<void>;

	hasRole(role: string): boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

type AuthProviderProps = {
	children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
	const [auth, setAuth] = useState<AuthenticatedUser | null>(null);
	const [loadingAuth, setLoadingAuth] = useState(true);
	const [authError, setAuthError] = useState<string | null>(null);
	
	const authVersion = useRef(0);
	
	const username = auth?.username ?? null;
	const fullName = auth?.fullName ?? null;

	const authService = useMemo(() => new AuthService(), []);

	const navigate = useNavigate();

	async function authenticate(
		performLogin: () => Promise<unknown>
	): Promise<AuthenticatedUser> {
		const version = ++authVersion.current;

		setAuthError(null);

		function assertCurrent() {
			if (version != authVersion.current) {
				throw new axios.CanceledError('Operação de autenticação substituída');
			}
		}

		try {
			await performLogin();
			assertCurrent();

			const user = await authService.me();
			assertCurrent();

			setAuth(null);
			setAuthError(null);
			navigate('/');

			return user;
		}
		catch (err) {
			assertCurrent();
			throw err;
		}
		finally {
			if (version == authVersion.current) {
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

		const version = ++authVersion.current;

		function assertCurrent() {
			if (version !== authVersion.current) {
				throw new axios.CanceledError('Operação de logout substituída');
			}
		}

		try {
			await authService.logout();
			assertCurrent();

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
			if (version === authVersion.current) {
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
		const version = authVersion.current;

		function isCurrent() {
			return active && version === authVersion.current;
		}

    async function loadAuthenticatedUser() {
			if (!isCurrent()) return;

			try {
				const user = await authService.me();

				if (!isCurrent()) return;

				if (active) {
					setAuth(user);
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
			authVersion.current += 1;
    };
	}, [authService]);

	useEffect(() => {
		function handleSessionExpired() {
			authVersion.current += 1;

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
	}, [auth, navigate]);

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

export function useAuthContext() {
	const context = useContext(AuthContext);

	if (!context) {
		throw new Error("useAuthContext deve ser usado dentro de AuthProvider");
	}

	return context;
}
