import { useEffect, useState } from 'react';

export type ConnectionStatus = 'online' | 'unstable' | 'offline';

export type ConnectionState = {
	status: ConnectionStatus;
	incident: number;
};

type BrowserConnection = EventTarget & {
	effectiveType?: string;
	downlink?: number;
	rtt?: number;
};

type NavigatorWithConnection = Navigator & {
	connection?: BrowserConnection;
};

const API_URL = import.meta.env.DEV
	? import.meta.env.VITE_API_URL_DEV
	: import.meta.env.VITE_API_URL_PROD;

const HEALTH_URL = `${String(API_URL ?? '').replace(/\/$/, '')}/health`;
const CHECK_INTERVAL = 10_000;
const REQUEST_TIMEOUT = 4_000;
const UNSTABLE_LATENCY = 1_800;

function getInitialState(): ConnectionState {
	const offline = typeof navigator !== 'undefined' && !navigator.onLine;
	return {
		status: offline ? 'offline' : 'online',
		incident: offline ? 1 : 0,
	};
}

function browserReportsSlowConnection(): boolean {
	const connection = (navigator as NavigatorWithConnection).connection;
	if (!connection) return false;

	return (
		connection.effectiveType === 'slow-2g' ||
		connection.effectiveType === '2g' ||
		(connection.downlink !== undefined && connection.downlink < 0.8) ||
		(connection.rtt !== undefined && connection.rtt > 1_500)
	);
}

export default function useStableConnection(): ConnectionState {
	const [connectionState, setConnectionState] = useState<ConnectionState>(getInitialState);

	useEffect(() => {
		let activeController: AbortController | null = null;

		function updateStatus(nextStatus: ConnectionStatus) {
			setConnectionState((current) => {
				if (current.status === nextStatus) return current;

				return {
					status: nextStatus,
					incident: nextStatus === 'online' ? current.incident : current.incident + 1,
				};
			});
		}

		async function verifyConnection() {
			if (!navigator.onLine) {
				updateStatus('offline');
				return;
			}

			activeController?.abort();
			activeController = new AbortController();
			const timeoutId = window.setTimeout(() => activeController?.abort(), REQUEST_TIMEOUT);
			const startedAt = performance.now();

			try {
				const response = await fetch(HEALTH_URL, {
					method: 'GET',
					cache: 'no-store',
					signal: activeController.signal,
				});

				const latency = performance.now() - startedAt;
				if (!response.ok) {
					updateStatus('offline');
				} else if (latency > UNSTABLE_LATENCY || browserReportsSlowConnection()) {
					updateStatus('unstable');
				} else {
					updateStatus('online');
				}
			} catch {
				updateStatus(navigator.onLine ? 'unstable' : 'offline');
			} finally {
				window.clearTimeout(timeoutId);
			}
		}

		function handleOffline() {
			activeController?.abort();
			updateStatus('offline');
		}

		const browserConnection = (navigator as NavigatorWithConnection).connection;
		void verifyConnection();
		const intervalId = window.setInterval(verifyConnection, CHECK_INTERVAL);

		window.addEventListener('offline', handleOffline);
		window.addEventListener('online', verifyConnection);
		browserConnection?.addEventListener('change', verifyConnection);

		return () => {
			activeController?.abort();
			window.clearInterval(intervalId);
			window.removeEventListener('offline', handleOffline);
			window.removeEventListener('online', verifyConnection);
			browserConnection?.removeEventListener('change', verifyConnection);
		};
	}, []);

	return connectionState;
}
