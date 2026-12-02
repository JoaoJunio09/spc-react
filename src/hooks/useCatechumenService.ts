import { useMemo } from "react";
import CatechumenService from "../services/CatechumenService";

function useCatechumenService() {
	const catechumenService = useMemo(
		() => new CatechumenService(),
		[]
	);

	return catechumenService;
}

export default useCatechumenService;
