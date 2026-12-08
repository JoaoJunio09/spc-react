import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { usePresenceContext } from "../../../context/PresenceContext";
import type { CatechumenResponse } from "../../../data/catechumen/CatechumenResponse";
import type { PresenceRequest } from "../../../data/presence/PresenceRequest";
import usePresenceService from "../../../hooks/usePresenceService";
import useAuthenticatedCatechist from "../../../hooks/useAuthenticatedCatechist";
import type { InfoDialogState } from "../../../types/InfoDialogState";
import { useStatusBannerContext } from "../../../context/StatusBannerContext";
import { useAuthContext } from "../../../context/authContextValue";
import { findVaultByCatechistId, removePendingAttendances } from "../../../services/IndexedDb";

function useConfirmPresense() {
	const { massId: paramMassId } = useParams();
	const [searchParams] = useSearchParams();
	const pending = searchParams.get('pendente') === 'true';
	const [error, setError] = useState<string | null>(null);
	const [massId, setMassId] = useState<number | null>(paramMassId ? Number(paramMassId) : null);
	const { clearPresenceFlow, pendingPresences, setPendingPresences } = usePresenceContext();
	const queryClient = useQueryClient();
	const { showStatusBanner } = useStatusBannerContext();
	const { username } = useAuthContext();
	const [catechumensConfirm] = useState<CatechumenResponse[] | null>(() => {
		const stored = sessionStorage.getItem('@catechumensPresent');
		return stored ? JSON.parse(stored) as CatechumenResponse[] : [];
	});
	const { catechist, loading: loadingCatechist, error: catechistError } = useAuthenticatedCatechist();
	const catechistId = catechist?.id;

	const presenceService = usePresenceService();

	const [infoDialog, setInfoDialog] = useState<InfoDialogState>({
		open: false,
		variant: 'info',
		title: '',
		description: '',
		buttonText: '',
		path: undefined
	});

	const confirmPresenceMutation = useMutation({
		mutationFn: (data: PresenceRequest[]) => presenceService.registerPresences(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['presences'] });
		}
	});

	function openInfoDialog(data: Omit<InfoDialogState, 'open'>) {
		setInfoDialog({
			open: true,
			...data
		});
	}

	function closeInfoDialog() {
		setInfoDialog((prev) => ({
			...prev,
			open: false
		}));
	}

	const hasSelectedMass = massId != null && Number.isFinite(massId);

	async function confirm() {
		const presentCatechumens = pending ? pendingPresences : catechumensConfirm;
		
		if (!hasSelectedMass || !presentCatechumens?.length) {
			setError('Dados inválidos para confirmar presenças');
			return;
		}
		if (!username) {
			setError('Usuário não definido');
			return;
		}
		if (pending && (loadingCatechist || !catechistId)) {
			setError(catechistError ?? 'Aguarde o carregamento do perfil do catequista responsável pelas presenças.');
			return;
		}

		try {
			const vault = pending && catechistId ? await findVaultByCatechistId(catechistId) : null;
			if (pending && (!vault || vault.ownerUserId !== catechistId)) {
				setError('Entre com o catequista responsável por estas presenças.');
				return;
			}
			const presences: PresenceRequest[] = presentCatechumens.map(catechumen => ({
				id: null, username, catechumenId: catechumen.id, massId: Number(massId),
				status: 'PRESENT', justification: null
			}));
			await confirmPresenceMutation.mutateAsync(presences);
			if (pending) {
				await removePendingAttendances(vault!.vaultId, presentCatechumens.map(catechumen => catechumen.id));
				setPendingPresences([]);
			}
			clearPresenceFlow();
			openInfoDialog({
				variant: 'success',
				title: 'Presenças registradas com sucesso',
				description: 'Os catequizandos foram confirmados na missa e o sistema atualizou os registros corretamente.',
				buttonText: 'Perfeito', path: '/inicio'
			});
			showStatusBanner('success', 'As Presenças foram registradas com sucesso.');
		} catch {
			openInfoDialog({
				variant: 'error', title: 'Erro no servidor',
				description: 'Houve um erro inesperado ao tentar registrar as presenças. Verifique sua conexão ou tente novamente em alguns instantes.',
				buttonText: 'Fechar', path: '/inicio'
			});
		}
	}
	
	return {
		error: error ?? (pending ? catechistError : null),
		loading: confirmPresenceMutation.isPending || (pending && loadingCatechist),
		pending,
		pendingPresences,
		catechumensConfirm,
		massId,
		hasSelectedMass,
		setMassId,
		infoDialog,
		closeInfoDialog,
		confirm
	}
}

export default useConfirmPresense;
