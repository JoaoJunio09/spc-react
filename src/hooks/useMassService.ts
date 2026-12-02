import { useMemo } from "react";
import MassService from "../services/MassService";

function useMassService() {
	const massService = useMemo(
		() => new MassService(),
		[]
	);

	return massService;
}

export default useMassService;
