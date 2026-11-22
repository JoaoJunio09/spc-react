import { CloudOff, Save, Search, ShieldCheck, WifiOff } from 'lucide-react';
import type { CatechumenResponse } from '../../../data/catechumen/CatechumenResponse';
import CatechumenCard from '../../registerPresence/components/CatechumenCard';
import '../../registerPresence/styles/registerPresence.css';

const offlineCatechumens: CatechumenResponse[] = [
	{
		id: 1,
		firstName: 'Ana Carolina',
		lastName: 'Souza',
		birthDate: '2015-04-12',
		communityOrParish: 'SAO_SEBASTIAO',
		step: {
			id: 1,
			stepName: 'PRIMEIRA_ETAPA',
			catechists: [{ id: 1, firstName: 'Maria', lastName: 'Aparecida' }],
		},
		currentFrequency: 0,
		totalFrequency: 0,
		presences: 0,
		absences: 0,
	},
	{
		id: 2,
		firstName: 'João Pedro',
		lastName: 'Almeida',
		birthDate: '2014-08-23',
		communityOrParish: 'SAO_SEBASTIAO',
		step: {
			id: 2,
			stepName: 'EUCARISTIA_UM',
			catechists: [{ id: 1, firstName: 'Maria', lastName: 'Aparecida' }],
		},
		currentFrequency: 0,
		totalFrequency: 0,
		presences: 0,
		absences: 0,
	},
	{
		id: 3,
		firstName: 'Mariana Oliveira',
		lastName: 'Lima',
		birthDate: '2012-11-05',
		communityOrParish: 'SAO_SEBASTIAO',
		step: {
			id: 3,
			stepName: 'PRE_CRISMA',
			catechists: [{ id: 2, firstName: 'José', lastName: 'Carlos' }],
		},
		currentFrequency: 0,
		totalFrequency: 0,
		presences: 0,
		absences: 0,
	},
];

const previewOnly = () => undefined;

function OfflinePresenceRegistration() {
	return (
		<main className="register-presence-container pb-16">
			<section
				className="mt-6 grid gap-5 rounded-2xl border border-slate-200 border-t-8 border-t-amber-400 bg-white p-5 shadow-lg shadow-slate-900/5 sm:grid-cols-[64px_minmax(0,1fr)_auto] sm:items-center sm:p-7"
				aria-labelledby="offline-presence-title"
			>
				<div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-800" aria-hidden="true">
					<WifiOff className="h-8 w-8" />
				</div>

				<div>
					<span className="mb-1 block text-sm font-extrabold uppercase tracking-wider text-amber-800">
						Modo offline
					</span>
					<h2 id="offline-presence-title" className="text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">
						Registro de presenças offline
					</h2>
					<p className="mt-2 max-w-2xl text-base leading-relaxed text-slate-600">
						Marque as presenças normalmente. A missa referente a estes registros
						será selecionada posteriormente, durante a sincronização.
					</p>
				</div>

				<div className="inline-flex min-h-11 items-center gap-2 justify-self-start rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-extrabold text-emerald-800">
					<ShieldCheck className="h-5 w-5" aria-hidden="true" />
					Salvamento local
				</div>
			</section>

			<section
				className="my-5 flex items-start gap-3 border-l-4 border-amber-400 bg-amber-50 px-4 py-4 text-amber-950"
				aria-label="Informação sobre sincronização"
			>
				<CloudOff className="mt-0.5 h-6 w-6 shrink-0 text-amber-800" aria-hidden="true" />
				<div>
					<strong className="text-base font-extrabold">Você pode continuar sem internet</strong>
					<p className="mt-1 text-base leading-relaxed text-amber-900">
						As presenças permanecerão neste dispositivo até o momento da sincronização.
					</p>
				</div>
			</section>

			<section className="search-section">
				<label htmlFor="offline-catechumen-search" className="mb-2 block text-base font-extrabold text-slate-700">
					Pesquisar catequizando
				</label>
				<div className="search-container">
					<Search className="search-icon" aria-hidden="true" />
					<input
						type="search"
						id="offline-catechumen-search"
						placeholder="Digite o nome do catequizando"
					/>
				</div>
			</section>

			<section className="attendance-section block" aria-labelledby="offline-catechumens-title">
				<div className="section-header">
					<div>
						<p className="text-sm font-bold text-slate-500">Catequizandos disponíveis</p>
						<h3 id="offline-catechumens-title" className="text-xl font-extrabold text-slate-900">
							3 catequizandos
						</h3>
					</div>
					<button type="button" className="btn-clear">Limpar seleção</button>
				</div>

				<div className="catequizandos-list" id="offline-catechumens-list">
					{offlineCatechumens.map((catechumen, index) => (
						<CatechumenCard
							key={catechumen.id}
							catechumen={catechumen}
							isPresent={index !== 1}
							isBlockButtonPresence={false}
							handleMarkPresence={previewOnly}
							handleMarkAbsence={previewOnly}
						/>
					))}
				</div>
			</section>

			<div className="actions-footer">
				<button type="button" className="btn-confirm-final">
					<Save className="h-5 w-5" aria-hidden="true" />
					Salvar registros offline
				</button>
			</div>
		</main>
	);
}

export default OfflinePresenceRegistration;
