import { useEffect, useState } from 'react';
import { apiBaseUrl } from '../../../services/apiBaseUrl';

const healthUrl = `${apiBaseUrl}/api/health`;
const HEALTH_TIMEOUT_MS = 8000;

export default function useConnectionStatus() {
  const [status, setStatus] = useState<'online' | 'unstable' | 'offline'>('online');

  useEffect(() => {
    let active = true;
    let checking = false;
    let hasSucceeded = false;
    let currentRequest: AbortController | null = null;

    const verify = async () => {
      if (checking || !active) return;
      if (!navigator.onLine) {
        setStatus('offline');
        return;
      }

      checking = true;
      const controller = new AbortController();
      currentRequest = controller;
      const timeoutId = window.setTimeout(() => controller.abort(), HEALTH_TIMEOUT_MS);
      const start = performance.now();

      try {
        const response = await fetch(healthUrl, {
          method: 'HEAD',
          cache: 'no-store',
          signal: controller.signal
        });

        if (!active) return;
        const latency = performance.now() - start;
        if (!response.ok) {
          setStatus('offline');
        } else {
          setStatus(hasSucceeded && latency > 1800 ? 'unstable' : 'online');
          hasSucceeded = true;
        }
      } catch {
        if (active) setStatus('offline');
      } finally {
        window.clearTimeout(timeoutId);
        currentRequest = null;
        checking = false;
      }
    };

    const handleOffline = () => setStatus('offline');
    let intervalId: number | undefined;
    const initialTimeoutId = window.setTimeout(() => {
      void verify();
      intervalId = window.setInterval(() => void verify(), 5000);
      window.addEventListener('offline', handleOffline);
      window.addEventListener('online', verify);
    }, 5000);

    return () => {
      active = false;
      currentRequest?.abort();
      window.clearTimeout(initialTimeoutId);
      window.clearInterval(intervalId);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', verify);
    };
  }, []);

  return status;
}
