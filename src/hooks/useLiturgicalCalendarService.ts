import { useMemo } from "react";
import LiturgicalCalendarService from "../services/LiturgicalCalendarService";

function useLiturgicalCalendarService() {
	const liturgicalCalendarService = useMemo(
		() => new LiturgicalCalendarService(),
		[]
	);

	return liturgicalCalendarService;
}

export default useLiturgicalCalendarService;
