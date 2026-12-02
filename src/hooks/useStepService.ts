import { useMemo } from "react";
import StepService from "../services/StepService";

function useStepService() {
	const stepService = useMemo(
		() => new StepService(),
		[]
	);

	return stepService;
}

export default useStepService;
