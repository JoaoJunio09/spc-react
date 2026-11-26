import { useEffect, useState } from "react";
import { usePresenceContext } from "../../../context/PresenceContext";
import type { CatechistResponse } from "../../../data/catechist/CatechistResponse";
import CatechistService from "../../../services/CatechistService";
import { findAllPendingAttendances, findVaultByCatechistId, hasPendingAttendances, removeOtherVaultsWithoutPendingAttendances, type VaultLocal } from "../../../services/IndexedDb";

export default function usePendingPresences() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [otherVaultsWithPending, setOtherVaultsWithPending] = useState<VaultLocal[]>([]);
	const [hasOwnPending, setHasOwnPending] = useState(false);

	const { pendingPresences, setPendingPresences } = usePresenceContext();

	async function loadPendingPresences(): Promise<void> {
		try {
			const stored = sessionStorage.getItem('catechist');
			const catechist = stored ? JSON.parse(stored) as CatechistResponse : null;
			if (!catechist) {
				setPendingPresences([]);
				setOtherVaultsWithPending([]);
				return;
			}
			const otherVaults = await removeOtherVaultsWithoutPendingAttendances(catechist.id);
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
			setOtherVaultsWithPending(otherVaults);
			const vault = await findVaultByCatechistId(catechist.id);
			setHasOwnPending(vault ? await hasPendingAttendances(vault.vaultId) : false);
			setPendingPresences([]);
		}
		catch (err) {
			const message = err instanceof Error
				? err.message
				: 'Erro ao buscar presenças pendentes no banco local.';
			setError(message);
		}
		finally {
			setLoading(false);
		}
	}

	async function unlock(pin: string): Promise<boolean> {
		setError(null);
		if (!/^\d{6}$/.test(pin)) {
			setError('Digite um PIN de 6 dígitos.');
			return false;
		}
		try {
			const stored = sessionStorage.getItem('catechist');
			const catechist = stored ? JSON.parse(stored) as CatechistResponse : null;
			const vault = catechist ? await findVaultByCatechistId(catechist.id) : null;
			if (!vault) throw new Error('Perfil local não encontrado.');
			const pending = await findAllPendingAttendances(vault.vaultId, pin);
			setPendingPresences(pending);
			return pending.length > 0;
		} catch (err) {
			setError(err instanceof Error ? err.message : 'Não foi possível desbloquear as presenças.');
			return false;
		}
	}

	useEffect(() => {
		void loadPendingPresences();
	}, []);

	const contains = hasOwnPending;

	return {
		loading,
		error,
		contains,
		unlock,
		unlocked: pendingPresences.length > 0,
		otherVaultsWithPending
	}
}
