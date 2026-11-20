import { useState } from 'react';
import { useAuthContext } from '../../../context/AuthContext';
import useStableConnection from '../../../features/auth/hooks/useStableConnection';
import ConnectionStatusModal from '.';

function ConnectionStatusController() {
	const { auth } = useAuthContext();
	const { status, incident } = useStableConnection();
	const [dismissedIncident, setDismissedIncident] = useState<number | null>(null);

	if (!auth || status === 'online') return null;

	const open = dismissedIncident !== incident;
	const closeCurrentIncident = () => setDismissedIncident(incident);

	return (
		<ConnectionStatusModal
			open={open}
			status={status}
			onContinueOffline={closeCurrentIncident}
			onCancel={closeCurrentIncident}
		/>
	);
}

export default ConnectionStatusController;
