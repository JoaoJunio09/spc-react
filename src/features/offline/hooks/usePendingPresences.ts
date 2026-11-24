import { useEffect, useState } from "react";
import { usePresenceContext } from "../../../context/PresenceContext";
import { findAllPendingAttendances } from "../../../services/IndexedDb";

export default function usePendingPresences() {
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const { pendingPresences, setPendingPresences } = usePresenceContext();

	async function loadPendingPresences(): Promise<void> {
		setLoading(true);
		setError(null);
		try {
			const pendingPresences = await findAllPendingAttendances();
			if (pendingPresences.length < 1) {
				setError('A lista de presenças pendentes está vazia.');
				return;
			}

			setPendingPresences(pendingPresences); 

		}
		catch (err) {
			const message = err instanceof Error
				? err.message
				: 'Erro ao buscar presenças pendentes no banco local.';
			setError(message);
		}
		finally {
			setLoading(false);
		}
	}

	useEffect(() => {
		void loadPendingPresences();
	}, []);

	const contains = pendingPresences.length > 0;

	return {
		loading,
		error,
		contains
	}
}