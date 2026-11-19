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

function useAuth() {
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
		loadCatechists();
	}, []);

	async function loadCatechists() {
		try {
			setError(null);
			const data: CatechistResponse[] = await catechistService.getAll({});
			setCatechists(data);
		}
		catch (err) {
			setError('Erro ao carregar os Catequistas');
		}
		const data = await catechistService.getAll({});
		setCatechists(data);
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