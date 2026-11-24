import { CalendarDays, Church } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import InfoDialog from '../../../components/feedback/InfoDialog';
import { useStatusBannerContext } from '../../../context/StatusBannerContext';
import type { PresenceRequest } from '../../../data/presence/PresenceRequest';
import ConflictInTheDatabaseException from '../../../exceptions/database/ConflicInTheDatabaseException';
import { DefineNameCatechists } from '../../../utils/DefineNameCatechists';
import useConfirmPresense from '../hooks/useConfirmPresence';

import { useAuthContext } from '../../../context/AuthContext';
import CalendaryModal from '../../home/components/CalendaryModal';
import EventDetails, { NoMassesEmptyState } from '../../home/components/EventDetails';
import useConfirmPresenceMasses from '../hooks/useConfirmPresenceMasses';
import '../../home/styles/home.css';
import '../styles/confirmPresence.css';
import ErrorMessage from '../../../components/feedback/ErrorMessage';
import { useState } from 'react';

function ConfirmPresence() {
	const [searchParams] = useSearchParams();
	const [error, setError] = useState<string | null>(null);
	const {
		pendingPresences,
		catechumensConfirm,
		confirmPresenceMutation,
		massId,
		clearPresenceFlow,
		infoDialog,
		openInfoDialog,
		closeInfoDialog
	} = useConfirmPresense();
	const { showStatusBanner } = useStatusBannerContext();
	const { username } = useAuthContext();

	const pending = searchParams.get('pendente') === 'true';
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

	async function handleConfirm() {
		if (!massId || catechumensConfirm?.length === 0 || catechumensConfirm === null) {
			// toast.error('Dados inválidos para confirmar presença');
			setError('Dados inválidos para confirmar presença');
			return;
		}

		if (!username) {
			toast.error('Usuário não definido');
			return;
		}

		try {
			const presences: PresenceRequest[] = catechumensConfirm.map((catechumen) => ({
				id: null,
				username: username,
				catechumenId: catechumen.id,
				massId: Number(massId),
				status: 'PRESENT',
				justification: null
			}));

			confirmPresenceMutation.mutate(presences);

			openInfoDialog({
				variant: 'success',
				title: "Presenças registradas com sucesso",
        description: "Os catequizandos foram confirmados na missa e o sistema atualizou os registros corretamente.",
        buttonText: "Perfeito",
        path: "/inicio"
			});
			
			showStatusBanner('success', 'As Presenças foram registradas com sucesso.');
		}
		catch (err) {
			if (err instanceof ConflictInTheDatabaseException) {
				openInfoDialog({
					variant: 'warning',
					title: "Presenças registradas",
					description: "Você selecinou alguns catequizandos que já estavam marcados com presença na missa, mas a operação foi concluída com sucesso.",
					buttonText: "Entendi, fechar",
					path: "/inicio"
				});
				showStatusBanner('success', 'As Presenças foram registradas com sucesso.');
				return;
			}

			openInfoDialog({
				variant: 'error',
				title: "Erro no servidor",
        description: "Houve um erro inesperado ao tentar registrar as presenças. Verifique sua conexão ou tente novamente em alguns instantes.",
        buttonText: "Fechar",
        path: "/inicio"
			});
		}
		finally {
			clearPresenceFlow();
		}
	}

	return (
		<main className="confirm-presence-container">
			<section className="page-intro">
				{pendingPresences && pending ? (
					<div>
						<h2>Confirmar Presenças Pendentes Off-line</h2>
						<p>Selecione a missa correspondente às presenças pendentes e confira os catequizandos antes de confirmar.</p>
					</div>
				) : (
					<div>
						<h2>Confirmar Presenças Registradas</h2>
						<p>Verifique a lista de catequizandos presentes antes de finalizar o registro.</p>
					</div>
				)}
			</section>

			{pending && (
				<section className="mb-10" aria-labelledby="confirm-masses-title">
					<div className="flex items-start gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6 mb-6 text-left">
						<div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700 border border-amber-200" aria-hidden="true">
							<Church className="w-6 h-6" />
						</div>
						<div>
							<h3 id="confirm-masses-title" className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">Selecione a missa</h3>
							<p className="mt-1 text-sm sm:text-base text-slate-700 leading-relaxed">Confira a data, o horário e o local para identificar a celebração das presenças pendentes.</p>
						</div>
					</div>
					<div className="flex justify-center mb-8">
						<button
							type="button"
							className="btn-primary"
							style={{ width: 'auto', padding: '.8rem 2rem', background: 'var(--primary-dark)' }}
							onClick={() => setIsCalendarOpen(true)}
						>
							<CalendarDays className="inline-block w-5 h-5 mr-2" aria-hidden="true" />
							Abrir calendário completo
						</button>
					</div>
					{isLoading ? (
						<p role="status">Carregando missas...</p>
					) : isError ? (
						<ErrorMessage title='Erro ao carregar' message='Não foi possível carregar as missas. Tente novamente mais tarde.' />
					) : events.length === 0 ? (
						<NoMassesEmptyState message={emptyMessage} description="Abra o calendário para consultar missas em outra data." />
					) : (
						<EventDetails events={events} loading={false} mode="listing" />
					)}
					{isCalendarOpen && (
						<CalendaryModal
							onClose={() => setIsCalendarOpen(false)}
							massesDates={massesDates}
							onSelectDate={setSelectedDate}
						/>
					)}
				</section>
			)}

			{pendingPresences && pending ? (
				<section className="review-section">
					<div className="review-list" id="reviewList">
						{pendingPresences?.map(catechumen => (
							<div key={catechumen.id} className="review-card">
								<div className="review-info">
									<h4 className='font-semibold'>{catechumen.firstName} {catechumen.lastName}</h4>
									<p>
										{DefineNameCatechists.define(catechumen.step)}
									</p>
								</div>
								<div className="review-badge">Presente</div>
							</div>
						))}
					</div>
				</section>
			) : (
				<section className="review-section">
					<div className="review-list" id="reviewList">
						{catechumensConfirm?.map(catechumen => (
							<div key={catechumen.id} className="review-card">
								<div className="review-info">
									<h4 className='font-semibold'>{catechumen.firstName} {catechumen.lastName}</h4>
									<p>
										{DefineNameCatechists.define(catechumen.step)}
									</p>
								</div>
								<div className="review-badge">Presente</div>
							</div>
						))}
					</div>
				</section>
			)}

			{error && (
				<ErrorMessage title='Erro ao salvar' message={error} />
			)}

			<section className="review-actions">
				{massId && (
					<button
						disabled={!massId}
						className="btn-back"
					>
						<p>Voltar e registrar</p>
					</button>
				)}

				<button
					// disabled={!massId}
					className="btn-confirm-submit"
					id="btnSubmit"
					onClick={handleConfirm}
				>
					<i data-lucide="check-circle-2"></i> Confirmar Presenças
				</button>
			</section>

			<InfoDialog
				open={infoDialog.open}
				onOpenChange={(open) => {
					if (!open) closeInfoDialog()
				}}
				variant={infoDialog.variant}
				title={infoDialog.title}
				description={infoDialog.description}
				buttonText={infoDialog.buttonText}
				path={infoDialog.path}
			/>
    </main>
	)
}

export default ConfirmPresence;
