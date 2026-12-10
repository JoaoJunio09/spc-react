import type { CatechumenResponse } from '../../../data/catechumen/CatechumenResponse';
import { DefineNameCatechists } from '../../../utils/DefineNameCatechists';
import FeedbackMessage from '../../../components/feedback/FeedbackMessage';

type Props = {
	pending: boolean;
	catechumens: CatechumenResponse[] | null;
	error: string | null;
	isSubmitting: boolean;
	hasSelectedMass: boolean;
	onBack?: () => void;
	onConfirm: () => void;
};

function PresenceReviewScreen({
	pending,
	catechumens,
	error,
	isSubmitting,
	hasSelectedMass,
	onBack,
	onConfirm
}: Props) {
	return (
		<div className="offline-review-screen">
			<section className="page-intro">
				{pending
					? <><h1>Confira as presenças pendentes</h1><p>Revise os catequizandos presentes antes de sincronizar e finalizar o registro.</p></>
					: <><h2>Confirmar Presenças Registradas</h2><p>Verifique a lista de catequizandos presentes antes de finalizar o registro.</p></>
				}
			</section>
			<section className="review-section">
				<div className="review-list" id="reviewList">
					{catechumens?.map(catechumen => (
						<div key={catechumen.id} className="review-card">
							<div className="review-info">
								<h4 className="font-semibold">{catechumen.firstName} {catechumen.lastName}</h4>
								<p>{DefineNameCatechists.define(catechumen.step)}</p>
							</div>
							<div className="review-badge">Presente</div>
						</div>
					))}
				</div>
			</section>
			{error && <FeedbackMessage variant="error" role="alert" title="Erro ao salvar" message={error} />}
			<section className="review-actions">
				{onBack && <button type="button" onClick={onBack} className="btn-back">{pending ? 'Voltar às missas' : 'Voltar e registrar'}</button>}
				<button
					disabled={isSubmitting || !hasSelectedMass}
					type="button"
					className="btn-confirm-submit"
					id="btnSubmit"
					onClick={onConfirm}
				>
					{isSubmitting ? 'Salvando...' : 'Confirmar presenças'}
				</button>
			</section>
		</div>
	);
}

export default PresenceReviewScreen;
