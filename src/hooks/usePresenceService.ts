import { useMemo } from "react";
import PresenceService from "../services/PresenceService";

function usePresenceService() {
	const presenceService = useMemo(
		() => new PresenceService(),
		[]
	);

	return presenceService;
}

export default usePresenceService;
