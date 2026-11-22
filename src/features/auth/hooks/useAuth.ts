import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useAuthContext } from "../../../context/AuthContext";
import type { AccountCredentials } from "../../../data/auth/AccountCredentials";
import type { CatechistCredentials } from "../../../data/auth/CatechistCredentials";
import type { CommunityOrParish } from "../../../enums/CommunityOrParish";
import AuthenticationError from "../../../exceptions/auth/AuthenticationError";
import InternalServerError from "../../../exceptions/server/InternalServerError";
import useCatechistService from "../../../hooks/useCatechistService";
import type { CatechistResponse } from "../../../data/catechist/CatechistResponse";
import useCatechumenService from "../../../hooks/useCatechumenService";
import { findAllCatechumens, getOrCreateVault, saveCatechumens, type CatechumenLocal } from "../../../services/IndexedDb";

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
	const [catechists, setCatechists] = useState<CatechistResponse[] | []>([]);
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
	const catechumenService = useCatechumenService();

	const { signIn: login, signInCatechist: loginCatechist } = useAuthContext();

	function handleOnChange(e: React.ChangeEvent<HTMLInputElement>) {
		const { name, value } = e.target;
		setAuthCoordinatorOrAdminData((prev) => ({
			...prev,
			[name]: value
		}));
	}

	function handleOnSelect(e: React.ChangeEvent<HTMLSelectElement>) {
		const { name, value } = e.target;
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
			toast.dismiss();
		}
		catch (err) {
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

			const offlineData = await prepareCatechumensOffline(
				credentials.catechistId
			);

			console.log("Vault atual:", offlineData.vaultId);
			console.log("Catequizandos locais:", offlineData.catechumens);

			toast.dismiss();
		}
		catch (err) {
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
		void catechistService.getAll({}).then((data) => {
			if (active) setCatechists(data);
		}).catch(() => {
			if (active) setError('Não foi possível carregar a lista de catequistas.');
		});

		return () => {
			active = false;
		};
	}, [catechistService, loadCatechistOptions]);

	async function prepareCatechumensOffline(
		catechistId: number
	): Promise<{
		vaultId: string;
		catechumens: CatechumenLocal[];
	}> {
		const vault = await getOrCreateVault(catechistId);

		let catechumens = await findAllCatechumens(vault.vaultId);

		if (catechumens.length === 0) {
			const remoteCatechumens = await catechumenService.getAll(undefined);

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
