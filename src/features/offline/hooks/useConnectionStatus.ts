import { useEffect, useState } from "react";
import { apiBaseUrl } from '../../../services/apiBaseUrl';

const healthUrl = `${apiBaseUrl}/api/health`;

export default function useConnectionStatus() {
	const [status, setStatus] = useState<'online' | 'unstable' | 'offline'>('online');

	useEffect(() => {
		const verify = async () => {
			if (!navigator.onLine) {
				setStatus('offline');
				return;
			}

			const start = performance.now();

			try {
				const response = await fetch(healthUrl, {
					method: 'HEAD',
					cache: 'no-store',
					signal:	AbortSignal.timeout(4000)
				});

				const latency = performance.now() - start;

				if (!response.ok) {
					setStatus('offline');
				} else if (latency > 1800) {
					setStatus('unstable');
				} else {
					setStatus('online');
				}
			}
			catch {
				setStatus('offline')
			}
		}

		const handleOffline = () => setStatus("offline");
		let intervalId: number | undefined;
		const initialTimeoutId = window.setTimeout(() => {
			void verify();
			intervalId = window.setInterval(verify, 5000);
			window.addEventListener('offline', handleOffline);
			window.addEventListener('online', verify);
		}, 5000);

		return () => {
			window.clearTimeout(initialTimeoutId);
			window.clearInterval(intervalId);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener("online", verify);
    };
	}, []);

	return status;
}
