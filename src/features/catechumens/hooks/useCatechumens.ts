import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import type { CatechumenResponse } from "../../../data/catechumen/CatechumenResponse";
import { emptyPageable } from "../../../data/pageable/Pageable";
import type { PageableParamsAPI } from "../../../data/pageable/PageableParamsAPI";
import useCatechumenService from "../../../hooks/useCatechumenService";
import useDebounce from "../../../hooks/useDebounce";
import useMassService from "../../../hooks/useMassService";
import useStepService from "../../../hooks/useStepService";
import useCatechistService from "../../../hooks/useCatechistService";
import useAuthenticatedCatechist from "../../../hooks/useAuthenticatedCatechist";

export type GeneralDataType = {
	totalCatechumens?: number,
  mediumFrequency?: number,
  attention?: number,
  totalMasses?: number,
  massesOccurred?: number,
}

function useCatechumens(scope: string) {
	const [fullName, setFullName] = useState('');
	const [selectedCatechistId, setCatechistId] = useState<number | null>(null);
	const { catechist, loading: loadingCatechist, error: catechistError } = useAuthenticatedCatechist();
	const catechistId = scope === 'mine' ? catechist?.id ?? null : selectedCatechistId;
	const [pageableParamsAPI, setPageableParamsAPI] = useState<PageableParamsAPI>({
		page: 0,
		size: 10,
		direction: 'asc'
	});

	const catechumenService = useCatechumenService();
	const massService = useMassService();
	const stepService = useStepService();
	const catechistService = useCatechistService();

	const debouncedName = useDebounce(fullName, 1000);

	const queryNumberOfMasses = useQuery({
		queryKey: ['numberOfMasses'],
		queryFn: () => massService.getNumberOfMasses(),
	});

	const numberOfMasses = queryNumberOfMasses.data;

	const queryStep = useQuery({
		queryKey: [
			'step',
			catechistId
		],
		queryFn: () => stepService.getAll({
			catechistId: catechistId ?? undefined
		}),
		enabled: scope === 'mine' && !!catechistId,
		retry: 3
	});

	const queryCatechists = useQuery({
		queryKey: ['catechists'],
		queryFn: () => catechistService.getAll({}),
		enabled: scope === 'all'
	});

	const queryMineCatechumensGeneral = useQuery({
		queryKey: [
			'mineGeneralData',
			catechistId
		],
		queryFn: () => catechumenService.filter({
			catechistId: catechistId ?? undefined
		}),
		enabled: scope === 'mine' && !!catechistId,
		retry: 3
	});

	const queryAllCatechumensGeneral = useQuery({
		queryKey: ['allGeneralData'],
		queryFn: () => catechumenService.retrieveDashboard(),
		enabled: scope === 'all',
		retry: 3
	});

	const queryMineCatechumens = useQuery({
		queryKey: [
			'mineCatechumens',
			debouncedName,
			catechistId
		],
		queryFn: ({ signal }) => catechumenService.filter({
			catechistId: catechistId ?? undefined,
			fullName: debouncedName ?? undefined,
			signal
		}),
		enabled: scope === 'mine' && !!catechistId,
		retry: 3
	});

	const queryAllCatechumens = useQuery({
		queryKey: [
			'allCatechumens',
			pageableParamsAPI.page,
			debouncedName,
			catechistId
		],
		queryFn: ({ signal }) => catechumenService.filter({
			pageable: pageableParamsAPI,
			fullName: debouncedName ?? undefined,
			catechistId: catechistId ?? undefined,
			signal
		}),
		enabled: scope === 'all',
		retry: 3
	});

	const generalDataMineCatechumens = useMemo<GeneralDataType>(() => ({
		totalCatechumens: queryMineCatechumensGeneral.data?._embedded.catechumens.length ?? 0,
		mediumFrequency: mediumFrequencyMineCatechumens() ?? 0,
		attention: inAttentionMineCatechumens(),
		totalMasses: numberOfMasses?.totalMasses ?? 0,
		massesOccurred: numberOfMasses?.totalMassesToThisToday ?? 0,
	}), [
		queryMineCatechumensGeneral.data,
		numberOfMasses
	]);

	const generalDataAllCatechumens = useMemo<GeneralDataType>(() => ({
		totalCatechumens: queryAllCatechumensGeneral.data?.total ?? 0,
		mediumFrequency: queryAllCatechumensGeneral.data?.mediumFrequency ?? 0,
		attention: queryAllCatechumensGeneral.data?.attention ?? 0,
		totalMasses: queryAllCatechumensGeneral.data?.totalMasses ?? 0,
		massesOccurred: queryAllCatechumensGeneral.data?.massesOccurred ?? 0,
	}), [
		queryAllCatechumensGeneral.data,
		numberOfMasses
	]);

	function mediumFrequencyMineCatechumens() {
		let frequency = 0;
		queryMineCatechumensGeneral.data?._embedded.catechumens.forEach(catechumen => {
			frequency += catechumen.currentFrequency;
		});
		const size = queryMineCatechumensGeneral.data?._embedded.catechumens.length;
		if (!size) {
			return;
		}
		return frequency / size;
	}

	function inAttentionMineCatechumens() {
		let attention = 0;
			queryMineCatechumensGeneral.data?._embedded.catechumens.forEach(catechumen => {
			if (catechumen.currentFrequency < 50) {
				attention++;
			}
		});
		return attention;
	}

	function search(value: string) {
		setFullName(value);
		setPageableParamsAPI({
			page: 0,
			size: 20,
			direction: 'asc'
		});
	}

	function filterByCatechist(id: number | null) {
		setPageableParamsAPI({
			page: 0,
			size: 20,
			direction: 'asc'
		});
		setCatechistId(id);
	}

	function selectPage(page: number) {
		setPageableParamsAPI(prev => ({
			...prev,
			page
		}));	
	}

	function nextPage() {
		setPageableParamsAPI(prev => ({
			...prev,
			page: (prev.page ?? 0) + 1
		}));
	}

	function previousPage() {
		setPageableParamsAPI(prev => ({
			...prev,
			page: (prev.page ?? 0) - 1
		}));	
	}

	return {
		selectPage,
		nextPage,
		previousPage,
		generalDataMineCatechumens,
		generalDataAllCatechumens,
		mineCatechumens: queryMineCatechumens.data ?? emptyPageable<CatechumenResponse, 'catechumens'>('catechumens'),
		allCatechumens: queryAllCatechumens.data ?? emptyPageable<CatechumenResponse, 'catechumens'>('catechumens'),
		steps: queryStep.data,
		catechists: queryCatechists.data ?? [],
		fullName,
		search,
		catechistId,
		filterByCatechist,
		isLoadingCatechists: queryCatechists.isLoading,
		catechistError,
		isLoadingMineCatechumens: loadingCatechist || queryMineCatechumens.isLoading,
		isLoadingAllCatechumens: queryAllCatechumens.isLoading,
	}
}

export default useCatechumens;
