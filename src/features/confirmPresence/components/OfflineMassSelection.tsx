import { ArrowRight, CalendarDays, Church } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import FeedbackMessage from '../../../components/feedback/FeedbackMessage';
import CalendaryModal from '../../home/components/CalendaryModal';
import EventDetails, { NoMassesEmptyState } from '../../home/components/EventDetails';
import type { Event } from '../../home/hooks/useLoadEvent';
import MassesSkeleton from './MassesSkeleton';

type Props = {
	events: Event[];
	massesDates: string[];
	emptyMessage: string;
	isLoading: boolean;
	isError: boolean;
	isCalendarOpen: boolean;
	selectedMassId: number | null;
	onSelectMass: Dispatch<SetStateAction<number | null>>;
	onOpenCalendar: () => void;
	onCloseCalendar: () => void;
	onSelectDate: (date: string) => void;
	onBack: () => void;
	onContinue: () => void;
};

function OfflineMassSelection({
	events,
	massesDates,
	emptyMessage,
	isLoading,
	isError,
	isCalendarOpen,
	selectedMassId,
	onSelectMass,
	onOpenCalendar,
	onCloseCalendar,
	onSelectDate,
	onBack,
	onContinue
}: Props) {
	return (
		<section className="offline-mass-selection" aria-labelledby="confirm-masses-title">
			<div className="offline-mass-heading">
				<div className="offline-mass-icon" aria-hidden="true"><Church className="w-6 h-6" /></div>
				<h1 id="confirm-masses-title">Selecione a missa</h1>
				<p>Confira a data, o horário e o local para identificar a celebração das presenças pendentes.</p>
			</div>
			<div className="flex justify-center mb-8">
				<button type="button" className="btn-primary" style={{ width: 'auto', padding: '.8rem 2rem', background: 'var(--primary-dark)' }} onClick={onOpenCalendar}>
					<CalendarDays className="inline-block w-5 h-5 mr-2" aria-hidden="true" />
					Abrir calendário completo
				</button>
			</div>
			{isLoading ? <MassesSkeleton /> : isError ? (
				<FeedbackMessage variant="error" role="alert" title="Não foi possível carregar as missas" message="Verifique sua conexão e tente novamente em alguns instantes." />
			) : events.length === 0 ? (
				<NoMassesEmptyState message={emptyMessage} description="Abra o calendário para consultar missas em outra data." />
			) : (
				<EventDetails events={events} loading={false} mode="listing" massId={selectedMassId} selectMass={onSelectMass} />
			)}
			{isCalendarOpen && <CalendaryModal onClose={onCloseCalendar} massesDates={massesDates} onSelectDate={onSelectDate} />}
			<div className="offline-step-actions">
				<button
					type="button"
					className="offline-secondary-button"
					onClick={onBack}
				>
					Voltar
				</button>
				<button
					type="button"
					className="offline-primary-button" 
					disabled={selectedMassId == null || !Number.isFinite(selectedMassId)}
					onClick={onContinue}
				>
					Prosseguir <ArrowRight size={20} aria-hidden="true" />
				</button>
			</div>
		</section>
	);
}

export default OfflineMassSelection;
