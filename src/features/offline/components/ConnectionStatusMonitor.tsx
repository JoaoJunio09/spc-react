import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useConnectionStatus from '../hooks/useConnectionStatus';
import ConnectionStatusModal from './ConnectionStatusModal';

type UnavailableConnectionStatus = 'unstable' | 'offline';

function DismissibleConnectionStatusModal({ status }: { status: UnavailableConnectionStatus }) {
	const [open, setOpen] = useState(true);
	const navigate = useNavigate();

	return (
		<ConnectionStatusModal
			open={open}
			status={status}
			onOpenChange={setOpen}
			onContinueOffline={() => navigate('/presencas/offline')}
		/>
	);
}

function ConnectionStatusMonitor() {
	const status = useConnectionStatus();

	if (status === 'online') return null;

	return <DismissibleConnectionStatusModal key={status} status={status} />;
}

export default ConnectionStatusMonitor;
