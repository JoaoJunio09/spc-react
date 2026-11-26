import { useCallback, useEffect, useState } from "react";
import type { CatechumenResponse } from "../../../data/catechumen/CatechumenResponse";
import { findAllCatechumens, findAllPendingAttendances, findAllVaults, savePendingAttendance, type VaultLocal } from "../../../services/IndexedDb";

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
			const [catechumens, pending] = await Promise.all([
				findAllCatechumens(vaultId),
				findAllPendingAttendances(vaultId)
			]);

			setCatechumensStored(catechumens);
			setCatechumensPresent(pending);

			if (pending.length > 0) {
				setExistingCatechumensPresent(true);
			}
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
		setSearch('');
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

	async function confirm(): Promise<void> {
		if (!selectedVaultId) {
			setError('Selecione o catequista antes de salvar as presenças.');
			return;
		}
		setLoading(true);
		setError(null);
		try {
			await Promise.all(
				catechumensPresent.map((catechumen) =>
					savePendingAttendance(selectedVaultId, catechumen)
				)
			);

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
		confirmed,
		vaults,
		selectedVaultId,
		selectVault,
		existingCatechumensPresent
	}
}
