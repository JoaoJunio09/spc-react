import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { usePresenceContext } from "../../../context/PresenceContext";
import type { CatechumenResponse } from "../../../data/catechumen/CatechumenResponse";
import useCatechumenService from "../../../hooks/useCatechumenService";
import usePresenceService from "../../../hooks/usePresenceService";

function useRegisterPresence() {
	const [fullName, setFullName]						= useState<string>('');
	const [countSelected, setCountSelected] = useState(0);

	const {
		catechumensPresent,
		setCatechumensPresent,
		presencesOfCatechumensSavedInDatabase,
		setPresencesOfCatechumensSavedInDatabase
	} = usePresenceContext();

	const catechumenService = useCatechumenService();
	const presenceService = usePresenceService();

	const navigate = useNavigate();

	const { massId } = useParams();
	const [searchParams] = useSearchParams();

	const isRetroactive = searchParams.get('retroativo') === 'true';

	const hasFilter = fullName.trim().length > 0;

	const query = useQuery({
		queryKey: ['catechumens', 'register-presence'],

		queryFn: ({ signal }) => catechumenService.getAll(signal),

		enabled: hasFilter,

		staleTime: 1000 * 60 * 5,
	});

	useEffect(() => {
		void checkExistingsPresences();
	}, [massId]);

	useEffect(() => {
		setCountSelected(catechumensPresent.length);
	}, [catechumensPresent.length]);

	async function checkExistingsPresences() {
		const catechumensIsPresent = await presenceService.getAll({ massId: Number(massId) });
		setPresencesOfCatechumensSavedInDatabase(catechumensIsPresent);
	}

	function markPresence(catechumen: CatechumenResponse) {
		if (!isPresent(catechumen)) {
			setCatechumensPresent([...catechumensPresent, catechumen]);
			setCountSelected(countSelected+1);
		}
	}

	function markAbsence(catechumen: CatechumenResponse) {
		if (isPresent(catechumen)) {
			setCatechumensPresent(prev => prev.filter(
				catechumenPresent => catechumenPresent.id !== catechumen.id
			));
			setCountSelected(countSelected-1);
		}
	}

	function review() {
		sessionStorage.setItem('@catechumensPresent', JSON.stringify(catechumensPresent));
		navigate(`/presencas/confirmar/${massId}`);
	}

	function isPresent(catechumen: CatechumenResponse): boolean {
		return catechumensPresent.some(catechumenPresent => catechumenPresent.id === catechumen.id);
	}

	function isBlockButtonPresence(catechumen: CatechumenResponse): boolean {
		return presencesOfCatechumensSavedInDatabase.some(catechumensPresent => catechumensPresent.catechumen.id === catechumen.id);
	}

	function search(value: string) {
		setFullName(value);
	}

	function clear(): boolean {
		setFullName('');
		setCatechumensPresent([]);
		setCountSelected(0);
		sessionStorage.removeItem('@catechumensPresent');

		if (catechumensPresent.length === 0) return true;
		return false;
	}

	return {
		catechumens: hasFilter ? (query.data ?? []) : [],
		loading: hasFilter && query.isLoading,
		error: query.error,
		checkExistingsPresences,
		fullName,
		markPresence,
		markAbsence,
		review,
		isPresent,
		isBlockButtonPresence,
		search,
		countSelected,
		isRetroactive,
		clear,
	}
}

export default useRegisterPresence;