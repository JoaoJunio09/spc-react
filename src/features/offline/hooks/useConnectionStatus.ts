import { useEffect, useState } from "react";

export default function useConnectionStatus() {

	const URL = `${import.meta.env.VITE_API_URL_PROD}/api/health`;

	const [status, setStatus] = useState<'online' | 'unstable' | 'offline'>('online');

	useEffect(() => {
		const verify = async () => {
			if (!navigator.onLine) {
				setStatus('offline');
				return;
			}

			const start = performance.now();

			try {
				const response = await fetch(URL, {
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

		verify();

		const intervalId = setInterval(verify, 5000);

		const handleOffline = () => setStatus("offline");
		window.addEventListener('offline', handleOffline);
		window.addEventListener('online', verify);

		return () => {
      clearTimeout(intervalId);
      window.removeEventListener("offline", () => setStatus("offline"));
      window.removeEventListener("online", verify);
    };
	}, [URL]);

	return status;
}
