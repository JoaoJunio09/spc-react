import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import InfoDialog from '../../../components/feedback/InfoDialog';
import { useAuthContext } from '../../../context/AuthContext';
import { useStatusBannerContext } from '../../../context/StatusBannerContext';
import type { PresenceRequest } from '../../../data/presence/PresenceRequest';
import { findVaultByCatechistId, removePendingAttendances } from '../../../services/IndexedDb';
import '../../home/styles/home.css';
import useConfirmPresense from '../hooks/useConfirmPresence';
import useConfirmPresenceMasses from '../hooks/useConfirmPresenceMasses';
import '../styles/confirmPresence.css';
import OfflineMassSelection from './OfflineMassSelection';
import OfflinePendingNotice from './OfflinePendingNotice';
import PresenceReviewScreen from './PresenceReviewScreen';

type Screen = 'notice' | 'mass' | 'review';

export default function ConfirmPresence() {
	const [screen, setScreen] = useState<Screen>('notice');
	const [error, setError] = useState<string | null>(null);
	const {
		pending,
		pendingPresences,
		setPendingPresences,
		catechistId,
		catechumensConfirm,
		confirmPresenceMutation,
		massId,
		setMassId,
		clearPresenceFlow,
		infoDialog,
		openInfoDialog,
		closeInfoDialog
	} = useConfirmPresense();
	const {
		setSelectedDate,
		isCalendarOpen,
		setIsCalendarOpen,
		massesDates,
		events,
		emptyMessage,
		isLoading,
		isError
	} = useConfirmPresenceMasses(pending);
	const { showStatusBanner } = useStatusBannerContext();
	const { username } = useAuthContext();
	const navigate = useNavigate();

	const hasSelectedMass = massId != null && Number.isFinite(massId);

	function goToScreen(nextScreen: Screen) {
		window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
		setScreen(nextScreen);
	}

	async function handleConfirm() {
		const presentCatechumens = pending ? pendingPresences : catechumensConfirm;
		if (!hasSelectedMass || !presentCatechumens?.length) {
			setError('Dados inválidos para confirmar presenças');
			return;
		}
		if (!username) {
			toast.error('Usuário não definido');
			return;
		}

		try {
			const vault = pending ? await findVaultByCatechistId(catechistId) : null;
			if (pending && (!vault || vault.ownerUserId !== catechistId)) {
				setError('Entre com o catequista responsável por estas presenças.');
				return;
			}
			const presences: PresenceRequest[] = presentCatechumens.map(catechumen => ({
				id: null, username, catechumenId: catechumen.id, massId: Number(massId),
				status: 'PRESENT', justification: null
			}));
			await confirmPresenceMutation.mutateAsync(presences);
			if (pending) {
				await removePendingAttendances(vault!.vaultId, presentCatechumens.map(catechumen => catechumen.id));
				setPendingPresences([]);
			}
			clearPresenceFlow();
			openInfoDialog({
				variant: 'success',
				title: 'Presenças registradas com sucesso',
				description: 'Os catequizandos foram confirmados na missa e o sistema atualizou os registros corretamente.',
				buttonText: 'Perfeito', path: '/inicio'
			});
			showStatusBanner('success', 'As Presenças foram registradas com sucesso.');
		} catch {
			openInfoDialog({
				variant: 'error', title: 'Erro no servidor',
				description: 'Houve um erro inesperado ao tentar registrar as presenças. Verifique sua conexão ou tente novamente em alguns instantes.',
				buttonText: 'Fechar', path: '/inicio'
			});
		}
	}

	return (
		<main className="confirm-presence-container">
			<div key={pending ? screen : 'standard-review'} className="confirm-screen">
				{pending && screen === 'notice' && (
					<OfflinePendingNotice
						count={pendingPresences.length}
						onContinue={() => goToScreen('mass')}
					/>
				)}
				{pending && screen === 'mass' && (
					<OfflineMassSelection
						events={events}
						massesDates={massesDates}
						emptyMessage={emptyMessage}
						isLoading={isLoading}
						isError={isError}
						isCalendarOpen={isCalendarOpen}
						selectedMassId={massId}
						onSelectMass={setMassId}
						onOpenCalendar={() => setIsCalendarOpen(true)}
						onCloseCalendar={() => setIsCalendarOpen(false)}
						onSelectDate={date => {
							setSelectedDate(date);
							setMassId(null);
						}}
						onBack={() => goToScreen('notice')}
						onContinue={() => goToScreen('review')}
					/>
				)}
				{(!pending || screen === 'review') && (
					<PresenceReviewScreen
						pending={pending}
						catechumens={pending ? pendingPresences : catechumensConfirm}
						error={error}
						isSubmitting={confirmPresenceMutation.isPending}
						hasSelectedMass={hasSelectedMass}
						onBack={pending ? () => goToScreen('mass') : massId ? () => navigate(`/presencas/registrar/${massId}`) : undefined}
						onConfirm={handleConfirm}
					/>
				)}
			</div>
			<InfoDialog
				open={infoDialog.open}
				onOpenChange={open => { if (!open) closeInfoDialog(); }}
				variant={infoDialog.variant} title={infoDialog.title}
				description={infoDialog.description} buttonText={infoDialog.buttonText}
				path={infoDialog.path}
			/>
		</main>
	);
}