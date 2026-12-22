import { useQuery } from "@tanstack/react-query";
import useCatechistService from "../../../hooks/useCatechistService";
import useStepService from "../../../hooks/useStepService";

function useStepsAndCatechists(scope: "all" | "step" | "catechist" = "all") {
  const catechistService = useCatechistService();
  const stepService = useStepService();
  const catechists = useQuery({
    queryKey: ["steps-and-catechists", "catechists"],
    queryFn: () => catechistService.getAll({}),
    enabled: scope !== "step"
  });
  const steps = useQuery({
    queryKey: ["steps-and-catechists", "steps"],
    queryFn: () => stepService.getAll({}),
    enabled: scope !== "catechist"
  });
  return { catechists, steps };
}

export default useStepsAndCatechists;
