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
	const {
		error,
		loading,
		pending,
		pendingPresences,
		catechumensConfirm,
		massId,
		hasSelectedMass,
		setMassId,
		infoDialog,
		closeInfoDialog,
		confirm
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
	const navigate = useNavigate();

	function goToScreen(nextScreen: Screen) {
		window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
		setScreen(nextScreen);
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
						isSubmitting={loading}
						hasSelectedMass={hasSelectedMass}
						onBack={pending ? () => goToScreen('mass') : massId ? () => navigate(`/presencas/registrar/${massId}`) : undefined}
						onConfirm={confirm}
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