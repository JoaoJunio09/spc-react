import { useEffect, useState } from "react";
import { useAuthContext } from "../../../context/authContextValue";
import type { AccountCredentials } from "../../../data/auth/AccountCredentials";
import type { CatechistCredentials } from "../../../data/auth/CatechistCredentials";
import type { CatechistResponse } from "../../../data/catechist/CatechistResponse";
import type { CatechumenResponse } from "../../../data/catechumen/CatechumenResponse";
import type { CommunityOrParish } from "../../../enums/CommunityOrParish";
import AuthenticationError from "../../../exceptions/auth/AuthenticationError";
import InternalServerError from "../../../exceptions/server/InternalServerError";
import useCatechistService from "../../../hooks/useCatechistService";
import CatechumenService from "../../../services/CatechumenService";
import { findAllCatechumens, getOrCreateVault, saveCatechumens } from "../../../services/IndexedDb";
import axios from "axios";

function assingsCommunityOrParish(selectedCode: string): CommunityOrParish | null {
	if (selectedCode === '0') return 'SAO_SEBASTIAO';
	else if (selectedCode === '1') return 'DIVINO_ESPIRITO_SANTO';
	return null;
}

type AuthCatechistData = {
	catechistId: string,
	code: string
}

type AuthCoordinatorOrAdminData = {
	username: string,
	password: string
}

function useAuth({ loadCatechistOptions = false } = {}) {
	const [catechists, setCatechists] = useState<CatechistResponse[]>([]);
	const [loadingCatechists, setLoadingCatechists] = useState(loadCatechistOptions);
	const [authCatechistData, setAuthCatechistData] = useState<AuthCatechistData>({
		catechistId: '',
		code: ''
	});
	const [authCoordinatorOrAdminData, setAuthCoordinatorOrAdminData] = useState<AuthCoordinatorOrAdminData>({
		username: '',
		password: ''
	});
	const [loading, setLoading] = useState(false);
	const [error, setError]	= useState<string | null>(null);

	const catechistService = useCatechistService();

	const { signIn: login, signInCatechist: loginCatechist } = useAuthContext();

	function handleOnChange(e: React.ChangeEvent<HTMLInputElement>) {
		const { name, value } = e.target;
		setAuthCoordinatorOrAdminData((prev) => ({
			...prev,
			[name]: value
		}));
	}

	function handleOnSelect(name: keyof AuthCatechistData, value: string) {
		setAuthCatechistData((prev) => ({
			...prev,
			[name]: value
		}));
	}

	async function signIn() {
		setError(null);
		setLoading(true);

		if (!authCoordinatorOrAdminData.username) {
			setLoading(false);
			return;
		}
		if (!authCoordinatorOrAdminData.password) {
			setLoading(false);
			return;
		}

		const credentials: AccountCredentials = {
			username: authCoordinatorOrAdminData.username,
			password: authCoordinatorOrAdminData.password
		}

		try {
			await login(credentials);
		}
		catch (err) {
			if (axios.isCancel(err)) return;

			if (err instanceof AuthenticationError) {
				setError(err.message);
			} else if (err instanceof InternalServerError) {
				setError(err.message);
			} else {
				setError('Erro inesperado. Tente novamente.');
			}
		}
		finally {
			setLoading(false);
		}
	}

	async function signInCatechist() {
		setError(null);
		setLoading(true);

		if (!authCatechistData.catechistId) {
			setLoading(false);
			return;
		}
		if (!authCatechistData.code) {
			setLoading(false);
			return;
		}

		const credentials: CatechistCredentials = {
			catechistId: Number(authCatechistData.catechistId),
			communityOrParish: assingsCommunityOrParish(authCatechistData.code)
		}

		try {
			await loginCatechist(credentials);

			await prepareCatechumensOffline(
				credentials.catechistId,
				catechists.find(catechist => catechist.id === credentials.catechistId)
			);

		}
		catch (err) {
			if (axios.isCancel(err)) return;

			if (err instanceof AuthenticationError) {
				setError(err.message);
			} else if (err instanceof InternalServerError) {
				setError(err.message);
			} else {
				setError('Erro inesperado. Tente novamente.');
			}
		}
		finally {
			setLoading(false);
		}
	}

	useEffect(() => {
		if (!loadCatechistOptions) return;

		let active = true;
		setLoadingCatechists(true);
		void catechistService.getAll({}).then((data) => {
			if (active) setCatechists([...data].sort((first, second) =>
				`${first.firstName} ${first.lastName}`.localeCompare(`${second.firstName} ${second.lastName}`, 'pt-BR')
			));
		}).catch((err) => {
			if (axios.isCancel(err)) return;
			if (active) setError('Não foi possível carregar a lista de catequistas.');
		}).finally(() => {
			if (active) setLoadingCatechists(false);
		});

		return () => {
			active = false;
		};
	}, [catechistService, loadCatechistOptions]);

	async function prepareCatechumensOffline(
		catechistId: number,
		catechist: CatechistResponse | undefined
	): Promise<{
		vaultId: string;
		catechumens: CatechumenResponse[];
	}> {
		const ownerName = catechist ? `${catechist.firstName} ${catechist.lastName}` : undefined;
		const vault = await getOrCreateVault(catechistId, ownerName);

		let catechumens = await findAllCatechumens(vault.vaultId);

		if (catechumens.length === 0) {
			const remoteCatechumens = await new CatechumenService().getAll(undefined);

			await saveCatechumens(vault.vaultId, remoteCatechumens);

			catechumens = await findAllCatechumens(vault.vaultId);
		}

		return {
			vaultId: vault.vaultId,
			catechumens,
		};
	}

	return {
		catechists,
		loadingCatechists,
		signIn,
		signInCatechist,
		handleOnChange,
		handleOnSelect,
		authCatechistData,
		authCoordinatorOrAdminData,
		loading,
		error
	}
}

export default useAuth;
