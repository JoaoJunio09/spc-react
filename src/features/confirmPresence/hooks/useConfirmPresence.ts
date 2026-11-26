import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { usePresenceContext } from "../../../context/PresenceContext";
import type { CatechistResponse } from "../../../data/catechist/CatechistResponse";
import type { CatechumenResponse } from "../../../data/catechumen/CatechumenResponse";
import type { PresenceRequest } from "../../../data/presence/PresenceRequest";
import usePresenceService from "../../../hooks/usePresenceService";
import type { InfoDialogState } from "../../../types/InfoDialogState";

function useConfirmPresense() {
	const { massId: paramMassId } = useParams();
	const [catechumensConfirm] = useState<CatechumenResponse[] | null>(() => {
		const stored = sessionStorage.getItem('@catechumensPresent');
		return stored ? JSON.parse(stored) as CatechumenResponse[] : [];
	});
	const [catechistId] = useState<number>(() => {
		const stored = sessionStorage.getItem('catechist');
		return stored ? (JSON.parse(stored) as CatechistResponse).id : 0;
	});
	const [massId, setMassId] = useState<number | null>(paramMassId ? Number(paramMassId) : null);
	const { clearPresenceFlow, pendingPresences, setPendingPresences } = usePresenceContext();
	const queryClient = useQueryClient();
	const [searchParams] = useSearchParams();
	const pending = searchParams.get('pendente') === 'true';

	const presenceService = usePresenceService();

	const [infoDialog, setInfoDialog] = useState<InfoDialogState>({
		open: false,
		variant: 'info',
		title: '',
		description: '',
		buttonText: '',
		path: undefined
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

	const confirmPresenceMutation = useMutation({
		mutationFn: (data: PresenceRequest[]) => presenceService.registerPresences(data),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['presences'] });
		}
	});
	
	return {
		pending,
		pendingPresences,
		setPendingPresences,
		catechumensConfirm,
		confirmPresenceMutation,
		massId,
		setMassId,
		catechistId,
		clearPresenceFlow,
		infoDialog,
		openInfoDialog,
		closeInfoDialog
	}
}

export default useConfirmPresense;
