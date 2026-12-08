import axios from "axios";
import { getAuthVersion } from "./authVersion";

const AUTH_COOKIE_LOCK = 'spc-auth-cookies';
const COOKIE_REVISION_KEY = 'spc-auth-cookie-revision';
export const IDENTIFY_REVISION_KEY = 'spc-auth-identify-revision';
export const SESSION_EXPIRED_KEY = 'spc-auth-session-expired';

type SessionExpiredNotice = {
	id: string;
	identifyRevision: string;
	cookieRevision: string;
};

// Indica qual conjunto de cookies estava em uso quando a operação começou.
export function getCookieRevision(): string {
	return localStorage.getItem(COOKIE_REVISION_KEY) ?? 'initial';
}

// Chamaremos isto depois de uma resposta que troca os cookies.
export function advanceCookieRevision(): void {
	localStorage.setItem(COOKIE_REVISION_KEY, crypto.randomUUID());
}

export function getIdentifyRevision(): string {
	return localStorage.getItem(IDENTIFY_REVISION_KEY) ?? 'initial';
}

export function advanceIdentifyRevision(): void {
	localStorage.setItem(
		IDENTIFY_REVISION_KEY,
		crypto.randomUUID()
	);
}

// O evento storage avisa apenas as outras abas; não guarda tokens.
export function publishSessionExpired(
	identifyRevision: string,
	cookieRevision: string
): void {
	const notice: SessionExpiredNotice = {
		id: crypto.randomUUID(),
		identifyRevision,
		cookieRevision
	};

	localStorage.setItem(SESSION_EXPIRED_KEY, JSON.stringify(notice));
}

// Ignora avisos antigos se outra aba já fez login ou renovou os cookies.
export function isCurrentSessionExpiredNotice(value: string | null): boolean {
	if (!value) return false;

	try {
		const notice: unknown = JSON.parse(value);
		if (typeof notice !== 'object' || notice === null) return false;

		const candidate = notice as Partial<SessionExpiredNotice>;
		return typeof candidate.id === 'string' &&
			candidate.identifyRevision === getIdentifyRevision() &&
			candidate.cookieRevision === getCookieRevision();
	} catch {
		return false;
	}
}

export async function withAuthCookiesLock<T>(
	version: number,
	operation: () => Promise<T>
): Promise<T> {
	if (!navigator.locks) {
		throw new Error('Este navegador não oferece suporte à coordenação da autenticação');
	}

	return navigator.locks.request(
		AUTH_COOKIE_LOCK,
		{ mode: 'exclusive' },
		async () => {
			// Podemos ter esperado outra aba terminar. Confira a versão
			// novamente antes de iniciar a operação
			if (version !== getAuthVersion()) {
				throw new axios.CanceledError('Operação da autenticação substituída.');
			}

			// O bloqueio permanece até a resposta desta Promise.
			return await operation();
		}
	)
}
