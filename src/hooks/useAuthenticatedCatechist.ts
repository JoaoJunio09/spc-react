import { useQuery } from "@tanstack/react-query";
import { useAuthContext } from "../context/authContextValue";
import useCatechistService from "./useCatechistService";

export default function useAuthenticatedCatechist() {
	const { auth, loadingAuth } = useAuthContext();
	const catechistService = useCatechistService();
	const username = auth?.username;
	const enabled = !!username && !!auth?.roles.includes('ROLE_CATECHIST');

	const query = useQuery({
		queryKey: ['authenticatedCatechist', username],
		enabled,
		queryFn: async () => {
			if (!username) throw new Error('Usuário não autenticado.');
			const catechists = await catechistService.getAll({ username });
			const catechist = catechists.find(item => item.userName === username);
			if (!catechist) {
				throw new Error('Não foi encontrado um catequista vinculado ao usuário autenticado.');
			}
			return catechist;
		},
		retry: false
	});

	return {
		catechist: enabled && !query.isError ? query.data ?? null : null,
		loading: loadingAuth || (enabled && query.isPending),
		error: enabled && query.isError
			? 'Não foi possível carregar o perfil do catequista autenticado. Tente novamente.'
			: null
	};
}
