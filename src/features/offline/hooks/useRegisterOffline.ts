import { useCallback, useEffect, useState } from "react";
import type { CatechumenResponse } from "../../../data/catechumen/CatechumenResponse";
import { findAllCatechumens, findAllPendingAttendances, findAllVaults, hasPendingAttendances, savePendingAttendances, type VaultLocal } from "../../../services/IndexedDb";

export default function useRegisterOffline() {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [search, setSearch] = useState('');
	const [catechumensStored, setCatechumensStored] = useState<CatechumenResponse[]>([]);
	const [catechumensPresent, setCatechumensPresent] = useState<CatechumenResponse[]>([]);
	const [confirmed, setConfirmed] = useState(false);
	const [vaults, setVaults] = useState<VaultLocal[]>([]);
	const [selectedVaultId, setSelectedVaultId] = useState<string | null>(null);
	const [existingCatechumensPresent, setExistingCatechumensPresent] = useState(false);
	const [unlocked, setUnlocked] = useState(false);

	const hasFilter = search.trim().length > 0;

	const loadOfflineCatechumens = useCallback(async (): Promise<void> => {
		setLoading(true);
		setError(null);

		try {
			const profiles = await findAllVaults();
			setVaults(profiles);
			if (profiles.length === 0) {
				throw new Error(
					"O modo off-line ainda não foi configurado neste navegador."
				);
			}
			const vaultId = selectedVaultId && profiles.some(profile => profile.vaultId === selectedVaultId)
				? selectedVaultId : profiles.length === 1 ? profiles[0].vaultId : null;
			if (!vaultId) {
				setCatechumensStored([]);
				return;
			}
			setSelectedVaultId(vaultId);
			
			const [catechumens, hasPending] = await Promise.all([
				findAllCatechumens(vaultId),
				hasPendingAttendances(vaultId)
			]);

			setCatechumensStored(catechumens);
			setExistingCatechumensPresent(hasPending);
		}
		catch (err: unknown) {
			const message =
        err instanceof Error
          ? err.message
          : "Erro ao carregar catequizandos locais.";

			setError(message);
      setCatechumensStored([]);
		}
		finally {
			setLoading(false);
		}
	}, [selectedVaultId]);

	function selectVault(vaultId: string) {
		setSelectedVaultId(vaultId);
		setCatechumensPresent([]);
		setExistingCatechumensPresent(false);
		setUnlocked(false);
		setSearch('');
	}

	async function unlock(pin: string): Promise<boolean> {
		if (!selectedVaultId || !/^\d{6}$/.test(pin)) {
			setError('Digite um PIN de 6 dígitos.');
			return false;
		}
		setLoading(true);
		setError(null);
		try {
			const pending = await findAllPendingAttendances(selectedVaultId, pin);
			setCatechumensPresent(pending);
			setUnlocked(true);
			return true;
		}
		catch (err) {
			setError(err instanceof Error ? err.message : 'Não foi possível desbloquear as presenças.');
			return false;
		}
		finally {
			setLoading(false);
		}
	}

	function markPresence(catechumen: CatechumenResponse): void {
		setCatechumensPresent((previous) => {
			const alreadyPresent = previous.some(
				(item) => item.id === catechumen.id
			);

			if (alreadyPresent) {
				return previous;
			}

			return [...previous, catechumen];
		});
	}

	function markAbsence(catechumen: CatechumenResponse): void {
		setCatechumensPresent((previous) =>
			previous.filter((item) => item.id !== catechumen.id)
		);
	}

	function clear(): void {
		setSearch("");
		setCatechumensPresent([]);
	}

	function isPresent(catechumen: CatechumenResponse): boolean {
		return catechumensPresent.some(catechumenPresent => catechumenPresent.id === catechumen.id);
	}

	async function confirm(pin: string): Promise<void> {
		if (!selectedVaultId) {
			setError('Selecione o catequista antes de salvar as presenças.');
			return;
		}
		if (!/^\d{6}$/.test(pin)) {
			setError('Digite um PIN de 6 dígitos.');
			return;
		}
		setLoading(true);
		setError(null);
		try {
			if (existingCatechumensPresent) {
				await findAllPendingAttendances(selectedVaultId, pin);
			}
			await savePendingAttendances(selectedVaultId, catechumensPresent, pin);

			setConfirmed(true);
		}
		catch (err: unknown) {
			const message =
				err instanceof Error
					? err.message
					: "Erro ao salvar presenças pendentes.";

			setError(message);
			setConfirmed(false);
		}
		finally {
			setLoading(false);
		}
	}

	const countSelected = catechumensPresent.length;

	useEffect(() => {
		void loadOfflineCatechumens();
	}, [loadOfflineCatechumens]);

	return {
		error,
		loading,
		search,
		setSearch,
		catechumensStored: hasFilter ? (catechumensStored ?? []) : [],
		markPresence,
		markAbsence,
		clear,
		isPresent,
		countSelected,
		reload: loadOfflineCatechumens,
		confirm,
		unlock,
		unlocked,
		confirmed,
		vaults,
		selectedVaultId,
		selectVault,
		existingCatechumensPresent
	}
}
