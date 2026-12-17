import { useState } from "react";
import ConflictInTheDatabaseException from "../../../exceptions/database/ConflicInTheDatabaseException";
import useMassService from "../../../hooks/useMassService";

function useMass() {
	const [loading, setLoading] = useState(false);

	const massService = useMassService();
	
	async function deleteMass(id: number, onSuccess: () => Promise<void>) {
		try {
			setLoading(true);

			if (!Number.isSafeInteger(id) || id <= 0) {
				return 'ID de missa inválido.';
			}

			await massService.delete(id);
			await onSuccess();
			return null;
		}
		catch (err) {
			if (err instanceof ConflictInTheDatabaseException) {
				return err.message;
			}
			return 'Não foi possível remover a missa. Tente novamente.';
		}
		finally {
			setLoading(false);
		}
	}

	return {
		deleteMass,
		loading,
	}
}

export default useMass;
