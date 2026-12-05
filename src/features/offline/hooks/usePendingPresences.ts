import { useEffect, useRef, useState } from "react";
import { usePresenceContext } from "../../../context/PresenceContext";
import useAuthenticatedCatechist from "../../../hooks/useAuthenticatedCatechist";
import CatechistService from "../../../services/CatechistService";
import { findAllPendingAttendances, findVaultByCatechistId, hasPendingAttendances, removeOtherVaultsWithoutPendingAttendances, type VaultLocal } from "../../../services/IndexedDb";

export default function usePendingPresences() {
	const [error, setError] = useState<string | null>(null);
	const [summary, setSummary] = useState<{
		ownerId: number;
		otherVaults: VaultLocal[];
		hasOwnPending: boolean;
		error: string | null;
	} | null>(null);
	const [unlockedCatechistId, setUnlockedCatechistId] = useState<number | null>(null);
	const { catechist, loading: loadingCatechist, error: catechistError } = useAuthenticatedCatechist();
	const catechistId = catechist?.id;
	const activeOwner = useRef<number | undefined>(catechistId);

	const { pendingPresences, setPendingPresences } = usePresenceContext();

	async function unlock(pin: string): Promise<boolean> {
		setError(null);
		if (!/^\d{6}$/.test(pin)) {
			setError('Digite um PIN de 6 dígitos.');
			return false;
		}
		try {
			if (loadingCatechist || !catechistId) {
				throw new Error(catechistError ?? 'Perfil do catequista ainda não disponível.');
			}
			const vault = await findVaultByCatechistId(catechistId);
			if (!vault) throw new Error('Perfil local não encontrado.');
			const pending = await findAllPendingAttendances(vault.vaultId, pin);
			if (activeOwner.current !== catechistId) return false;
			setPendingPresences(pending);
			setUnlockedCatechistId(catechistId);
			return pending.length > 0;
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Não foi possível desbloquear as presenças.');
			return false;
		}
	}

	useEffect(() => {
		let active = true;
		activeOwner.current = catechistId;

		async function loadPendingPresences(): Promise<void> {
			try {
				if (loadingCatechist || !catechistId) return;
				const otherVaults = await removeOtherVaultsWithoutPendingAttendances(catechistId);
				if (otherVaults.some(vault => !vault.ownerName)) {
					try {
						const catechists = await new CatechistService().getAll({});
						for (const vault of otherVaults) {
							const owner = catechists.find(item => item.id === vault.ownerUserId);
							if (owner) vault.ownerName = `${owner.firstName} ${owner.lastName}`;
						}
					} catch {
						// O aviso continua disponível mesmo se a lista de nomes não carregar.
					}
				}
				const vault = await findVaultByCatechistId(catechistId);
				const hasPending = vault ? await hasPendingAttendances(vault.vaultId) : false;
				if (active) {
					setSummary({ ownerId: catechistId, otherVaults, hasOwnPending: hasPending, error: null });
					setError(null);
					setPendingPresences([]);
					setUnlockedCatechistId(null);
				}
			} catch (err) {
				if (active && catechistId) {
					setSummary({
						ownerId: catechistId,
						otherVaults: [],
						hasOwnPending: false,
						error: err instanceof Error ? err.message : 'Erro ao buscar presenças pendentes no banco local.'
					});
				}
			}
		}

		void loadPendingPresences();
		return () => {
			active = false;
			activeOwner.current = undefined;
		};
	}, [catechistId, loadingCatechist, setPendingPresences]);

	const currentSummary = summary?.ownerId === catechistId ? summary : null;

	return {
		loading: loadingCatechist || (!!catechistId && !currentSummary),
		error: catechistError ?? currentSummary?.error ?? (currentSummary ? error : null),
		contains: currentSummary?.hasOwnPending ?? false,
		unlock,
		unlocked: unlockedCatechistId === catechistId && pendingPresences.length > 0,
		otherVaultsWithPending: currentSummary?.otherVaults ?? []
	}
}
