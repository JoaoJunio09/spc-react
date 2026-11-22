import { findAllCatechumens } from "../../../services/IndexedDb"

export default function useRegisterOffline() {
	

	const store_catechumens = await findAllCatechumens();

	return {

	}
}