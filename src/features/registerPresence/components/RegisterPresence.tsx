import { Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import FeedbackMessage from '../../../components/feedback/FeedbackMessage';
import { notifyFeedback } from '../../../components/feedback/FeedbackMessage/notifyFeedback';
import ConfirmDialog from '../../../components/feedback/ConfirmDialog/ConfirmDialog';
import type { CatechumenResponse } from '../../../data/catechumen/CatechumenResponse';
import useLoadSteps from '../hooks/useLoadSteps';
import useRegisterPresence from '../hooks/useRegisterPresence';
import CatechumenCard from './CatechumenCard';
import CatechumenCardSkeleton from './CatechumenCardSkeleton';
import RetroactivePresenceModal from './RetroactivePresenceModal';

import '../styles/registerPresence.css';

type RetroactivePresenceModalType = {
	openModal: boolean,
	catechumen?: CatechumenResponse
}

function RegisterPresence() {
	const [retroactiveModal, setRetroactiveModal] = useState<RetroactivePresenceModalType>({
		openModal: false
	});
	const [openClearDialog, setOpenClearDialog] = useState(false);

	const { error: errorLoadSteps, loading: loadingSteps } = useLoadSteps();
	const {
		catechumens,
		loading,
		error,
		checkExistingsPresences,
		fullName,
		markPresence,
		markAbsence,
		review,
		isPresent,
		isBlockButtonPresence,
		search,
		countSelected,
		isRetroactive,
		clear
	} = useRegisterPresence();

	useEffect(() => {
		checkExistingsPresences();
	}, []);

	function handleSearchCatechumens(fullName: string) {
		search(fullName);
	}

	function handleMarkPresence(catechumen: CatechumenResponse) {
		if (isRetroactive) {
			setRetroactiveModal({
				openModal: true,
				catechumen: catechumen
			})
		}

		markPresence(catechumen);
	}

	function handleReview() {
		if (countSelected === 0) {
			notifyFeedback({ variant: 'info', title: 'Seleção necessária', message: 'Marque no mínimo 1 catequizando.' });
			return;
		}

		review();
	}

	function handleClear() {
		clear();
		setOpenClearDialog(false);
	}

	function handleCloseRetroactiveModal() {
		setRetroactiveModal({
			openModal: false
		});
		clear();
	}

	const filteredCatechumens = useMemo(() => {
		return catechumens.filter(catechumen => {
			const matchesSearch = 
				`${catechumen.firstName} ${catechumen.lastName}`.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(fullName.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
			return matchesSearch;
		});
	}, [fullName, catechumens]);

	return (
		<main className="register-presence-container">
			<section className="page-intro page-heading">
				<h2>Registrar Presença na Missa</h2>
				<p>Pesquise um catequizando específico.</p>
			</section>
      {loadingSteps && <FeedbackMessage variant="info" title="Carregando" message="Carregando as etapas…" />}
      {errorLoadSteps && <FeedbackMessage variant="error" role="alert" title="Erro ao carregar etapas" message={errorLoadSteps} />}
      {error && <FeedbackMessage variant="error" role="alert" title="Erro ao registrar presença" message={error.message} />}

			<section className="search-section">
				<div className="search-container">
					<Search className="search-icon" />
					<input
						type="text"
						id="inputSearch"
						placeholder="Pesquisar o nome do catequizando..."
						value={fullName}
						onChange={(e) => handleSearchCatechumens(e.target.value)}
					/>
				</div>
			</section>

			<section
				className="attendance-section"
				style={{
					display: fullName || (catechumens.length ?? 0) > 0
						? 'block'
						: 'none'
				}}
			>
				<div className="section-header">
					<h3 id="tituloListagem">
						{fullName ? `Resultados para: ${fullName}` : 'Catequizandos'}
					</h3>
					<button
						className="btn-clear"
						id="reset"
						onClick={() => setOpenClearDialog(true)}
					>
						Limpar Seleção
					</button>
				</div>

				<ConfirmDialog
					open={openClearDialog}
					onOpenChange={setOpenClearDialog}
					title="Limpar seleção"
					description="Tem certeza que deseja limpar a seleção atual? Os catequizandos marcados serão removidos da revisão atual."
					confirmText="Sim, limpar"
					cancelText="Cancelar"
					variant="danger"
					onConfirm={handleClear}
				/>

				<div className="catequizandos-list" id="listCatechumens">
					{
						loading
							? Array.from({ length: 4 }).map((_, index) => (
								<CatechumenCardSkeleton key={index} />
							))
							: filteredCatechumens.map(catechumen => (
								<CatechumenCard
									key={catechumen.id}
									catechumen={catechumen}
									isPresent={isPresent(catechumen)}
									isBlockButtonPresence={isBlockButtonPresence(catechumen)}
									handleMarkPresence={() => handleMarkPresence(catechumen)}
									handleMarkAbsence={() => markAbsence(catechumen)}
								/>
							))
					}
				</div>
			</section>

			{countSelected && countSelected > 0 ? (
				<div className="actions-footer" id="actions-footer">
					<button className="btn-confirm-final" onClick={() => handleReview()}>
						<i data-lucide="eye"></i>
						Revisar (<span id="countSelected">{countSelected}</span>)
					</button>
				</div>
			) : null}

			{retroactiveModal.openModal &&
				<RetroactivePresenceModal
					open={retroactiveModal.openModal}
					loading={false}
					catechumen={retroactiveModal.catechumen}
					onClose={handleCloseRetroactiveModal}
				/>
			}
		</main>
	)
}

export default RegisterPresence;
