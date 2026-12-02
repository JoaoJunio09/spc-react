import { useMemo } from "react";
import CatechistService from "../services/CatechistService";

function useCatechistService() {
	const catechistService = useMemo(
		() => new CatechistService(),
		[]
	);

	return catechistService;
}

export default useCatechistService;
