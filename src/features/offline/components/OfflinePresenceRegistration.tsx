import { ArrowLeft, CheckCircle2, CloudOff, Database, LogIn, Search, ShieldCheck, WifiOff } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CatechumenCard from '../../registerPresence/components/CatechumenCard';
import '../../registerPresence/styles/registerPresence.css';
import useRegisterOffline from '../hooks/useRegisterOffline';
import FeedbackMessage from '../../../components/feedback/FeedbackMessage';

function OfflinePresenceRegistration() {
	const [pin, setPin] = useState('');
	const {
		error,
		search,
		setSearch,
		catechumensStored,
		markPresence,
		markAbsence,
		clear,
		isPresent,
		countSelected,
		confirm,
		unlock,
		unlocked,
		loading,
		confirmed,
		vaults,
		selectedVaultId,
		selectVault,
		existingCatechumensPresent
	} = useRegisterOffline();
	const navigate = useNavigate();

	const filteredCatechumens = useMemo(() => {
		return catechumensStored.filter(catechumen => {
			const matchesSearch =
				`${catechumen.firstName} ${catechumen.lastName}`.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(search.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
			return matchesSearch;
		});
	}, [search, catechumensStored]);

	if (confirmed) {
		return (
			<main className="register-presence-container flex min-h-[70vh] items-center justify-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16 mt-10">
				<section
					className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-emerald-200 bg-white shadow-2xl shadow-emerald-950/10"
					role="status"
					aria-live="polite"
				>
					<div className="absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-emerald-400 via-emerald-500 to-teal-500" />

					<div className="px-6 py-10 text-center sm:px-10 sm:py-12">
						<div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 ring-8 ring-emerald-50">
							<CheckCircle2 className="h-11 w-11 text-emerald-700" aria-hidden="true" />
						</div>

						<span className="mt-7 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-extrabold uppercase tracking-wide text-emerald-800">
							<ShieldCheck className="h-4 w-4" aria-hidden="true" />
							Salvamento concluído
						</span>

						<h1 className="mt-4 text-3xl font-black leading-tight text-slate-900 sm:text-4xl">
							{countSelected === 0 ? 'Pendências removidas com sucesso!' : 'Presenças salvas com sucesso!'}
						</h1>

						<p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
							{countSelected === 0 ? 'Não há mais presenças pendentes neste perfil.' : `${countSelected} ${countSelected === 1 ? 'presença foi salva' : 'presenças foram salvas'} neste dispositivo e aguardam sincronização.`}
						</p>

						<div className="mt-8 grid gap-3 text-left sm:grid-cols-2">
							<div className="flex gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
								<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
									<Database className="h-5 w-5" aria-hidden="true" />
								</div>
								<div>
									<strong className="font-extrabold text-slate-900">Dados guardados localmente</strong>
									<p className="mt-1 text-sm leading-relaxed text-slate-600">As presenças permanecerão neste navegador até a sincronização.</p>
								</div>
							</div>

							<div className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
								<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-amber-800 shadow-sm">
									<LogIn className="h-5 w-5" aria-hidden="true" />
								</div>
								<div>
									<strong className="font-extrabold text-amber-950">Próximo passo</strong>
									<p className="mt-1 text-sm leading-relaxed text-amber-900">Quando a conexão voltar, faça login para escolher a missa e sincronizar.</p>
								</div>
							</div>
						</div>

						<button
							type="button"
							onClick={() => navigate('/', { replace: true })}
							className="cursor-pointer mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-base font-extrabold text-white shadow-lg shadow-emerald-900/20 transition hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 sm:w-auto"
						>
							<ArrowLeft className="h-5 w-5" aria-hidden="true" />
							Voltar ao login
						</button>
					</div>
				</section>
			</main>
		);
	}

	return (
		<main className="register-presence-container pb-16">
			<Link to="/offline" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-amber-700">
				<ArrowLeft className="h-4 w-4" aria-hidden="true" />
				Voltar ao modo offline
			</Link>

			{vaults.length > 1 && (
				<div className="my-5 rounded-2xl border border-amber-200 bg-white p-5">
					<label htmlFor="offline-profile" className="mb-2 block font-bold text-slate-900">Catequista deste registro</label>
					<select id="offline-profile" value={selectedVaultId ?? ''} onChange={event => { selectVault(event.target.value); setPin(''); }} className="min-h-12 w-full rounded-lg border border-slate-300 px-3">
						<option value="" disabled>Selecione seu nome</option>
						{vaults.map(vault => <option key={vault.vaultId} value={vault.vaultId}>{vault.ownerName ?? `Catequista ${vault.ownerUserId}`}</option>)}
					</select>
				</div>
			)}

			{existingCatechumensPresent && !unlocked ? (
				<section className="my-6 rounded-2xl border border-amber-200 bg-white p-6 shadow-sm">
					<h1 className="text-xl font-bold">Presenças pendentes neste perfil</h1>
					<p className="mt-2 text-slate-600">Digite o PIN usado no registro para visualizar ou adicionar presenças.</p>
					{error && <FeedbackMessage variant="error" role="alert" title="Não foi possível desbloquear" message={error} />}
					<form className="mt-4 flex flex-wrap gap-3" onSubmit={async event => { event.preventDefault(); if (await unlock(pin)) setPin(''); }}>
						<label htmlFor="unlock-pin" className="sr-only">PIN de 6 dígitos</label>
						<input id="unlock-pin" type="password" inputMode="numeric" autoComplete="off" maxLength={6} pattern="[0-9]{6}" required value={pin} onChange={event => setPin(event.target.value.replace(/\D/g, '').slice(0, 6))} className="min-h-12 rounded-lg border border-slate-300 px-3" placeholder="PIN de 6 dígitos" />
						<button type="submit" disabled={loading} className="min-h-12 rounded-lg bg-amber-800 px-5 font-bold text-white disabled:opacity-50">Desbloquear</button>
					</form>
				</section>
			) : (
				<section>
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

					{error && <FeedbackMessage variant="error" role="alert" title='Erro ao carregar' message={error} />}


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
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								type="search"
								id="offline-catechumen-search"
								placeholder="Digite o nome do catequizando"
							/>
						</div>
					</section>

					<section className="attendance-section block" aria-labelledby="offline-catechumens-title">
						{search && (
							<div className="section-header">
								<h3 id="tituloListagem">
									{search ? `Resultados para: ${search}` : 'Catequizandos'}
								</h3>
								<button
									className="btn-clear"
									id="reset"
									onClick={clear}
								>
									Limpar Seleção
								</button>
							</div>
						)}
						<div className="catequizandos-list" id="offline-catechumens-list">
							{filteredCatechumens.map(catechumen => (
								<CatechumenCard
									key={catechumen.id}
									catechumen={catechumen}
									isPresent={isPresent(catechumen)}
									isBlockButtonPresence={false}
									handleMarkPresence={markPresence}
									handleMarkAbsence={markAbsence}
								/>
							))}
						</div>
					</section>

					{countSelected && countSelected > 0 ? (
						<div className="actions-footer" id="actions-footer">
							<form className="flex flex-wrap items-center gap-3" onSubmit={async event => { event.preventDefault(); await confirm(pin); setPin(''); }}>
								<label htmlFor="save-pin" className="font-semibold">{existingCatechumensPresent ? 'Confirme seu PIN' : 'Crie um PIN de 6 dígitos'}</label>
								<input id="save-pin" type="password" inputMode="numeric" autoComplete="off" maxLength={6} pattern="[0-9]{6}" required value={pin} onChange={event => setPin(event.target.value.replace(/\D/g, '').slice(0, 6))} className="min-h-12 rounded-lg border border-slate-300 px-3" placeholder="PIN de 6 dígitos" />
								<button type="submit" disabled={loading} className="btn-confirm-final"><span id="countSelected">Salvar {countSelected} {countSelected === 1 ? 'registro' : 'registros'} off-line</span></button>
							</form>
						</div>
					) : null}
				</section>
			)}

		</main>
	);
}

export default OfflinePresenceRegistration;
