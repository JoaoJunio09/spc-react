import { useEffect, useState } from 'react';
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
			onContinueOffline={() => navigate('/offline')}
		/>
	);
}

function ConnectionStatusMonitor() {
	const status = useConnectionStatus();
	const [delayedStatus, setDelayedStatus] = useState(status);

	useEffect(() => {
		const timeout = setTimeout(() => {
			setDelayedStatus(status);
		}, 2000);

		return () => clearTimeout(timeout);
	}, [status]);

	if (delayedStatus === 'online') return null;

	return <DismissibleConnectionStatusModal key={delayedStatus} status={delayedStatus} />;
}

export default ConnectionStatusMonitor;
