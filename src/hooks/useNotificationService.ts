import { useMemo } from "react";
import NotificationService from "../services/NotificationService";

function useNotificationService() {
	const notificationService = useMemo(
		() => new NotificationService(),
		[]
	);

	return notificationService;
}

export default useNotificationService;
