import { useQuery } from "@tanstack/react-query";
import useCatechistService from "../../../hooks/useCatechistService";
import useStepService from "../../../hooks/useStepService";

function useStepsAndCatechists() {
  const catechistService = useCatechistService();
  const stepService = useStepService();
  const catechists = useQuery({
    queryKey: ["steps-and-catechists", "catechists"],
    queryFn: () => catechistService.getAll({})
  });
  const steps = useQuery({
    queryKey: ["steps-and-catechists", "steps"],
    queryFn: () => stepService.getAll({})
  });
  return { catechists, steps };
}

export default useStepsAndCatechists;
