import { useEffect, useState } from "react";
import { usePresenceContext } from "../../../context/PresenceContext";
import type { CatechistResponse } from "../../../data/catechist/CatechistResponse";
import CatechistService from "../../../services/CatechistService";
import { findAllPendingAttendances, findVaultByCatechistId, removeOtherVaultsWithoutPendingAttendances, type VaultLocal } from "../../../services/IndexedDb";

export default function usePendingPresences() {
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState<string | null>(null);
	const [otherVaultsWithPending, setOtherVaultsWithPending] = useState<VaultLocal[]>([]);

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
			const pending = vault ? await findAllPendingAttendances(vault.vaultId) : [];
			setPendingPresences(pending);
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

	useEffect(() => {
		void loadPendingPresences();
	}, []);

	const contains = pendingPresences.length > 0;

	return {
		loading,
		error,
		contains,
		otherVaultsWithPending
	}
}
