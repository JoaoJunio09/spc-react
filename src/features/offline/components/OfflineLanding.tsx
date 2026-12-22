import { ArrowRight, CloudOff, Database, ShieldCheck, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';

function OfflineLanding() {
	return (
		<main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
			<div className="grid w-full overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5 lg:grid-cols-[1.15fr_0.85fr]">
				<section className="p-7 text-center sm:p-10 lg:p-14" aria-labelledby="offline-title">
					<div className="mx-auto mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-800" aria-hidden="true">
						<WifiOff className="h-8 w-8" />
					</div>
					<span className="text-sm font-bold uppercase tracking-wider text-amber-800">SPC · Modo offline</span>
					<h1 id="offline-title" className="mx-auto mt-3 max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
						Você pode continuar sem conexão
					</h1>
					<p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
						O registro de presenças offline está disponível quando você precisar. Se não for registrar agora, pode permanecer nesta página e iniciar mais tarde.
					</p>
					<Link
						to="/offline/registrar-presencas"
						className="mt-8 inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-xl bg-amber-700 px-6 py-3 text-center text-base font-bold text-white shadow-md shadow-amber-900/10 transition-colors hover:bg-amber-800 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-amber-800 sm:w-auto"
					>
						Registrar presenças offline
						<ArrowRight className="h-5 w-5" aria-hidden="true" />
					</Link>
				</section>

				<aside className="flex flex-col justify-center gap-5 border-t border-slate-200 bg-slate-50 p-7 sm:p-10 lg:border-l lg:border-t-0" aria-label="Como funciona o modo offline">
					<div className="flex gap-4">
						<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700 shadow-sm"><CloudOff className="h-5 w-5" aria-hidden="true" /></div>
						<div><h2 className="font-bold text-slate-900">Sem internet no momento</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">Você pode marcar as presenças mesmo sem conexão.</p></div>
					</div>
					<div className="flex gap-4">
						<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700 shadow-sm"><Database className="h-5 w-5" aria-hidden="true" /></div>
						<div><h2 className="font-bold text-slate-900">Salvas neste dispositivo</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">Depois de salvar, os registros ficam guardados neste navegador.</p></div>
					</div>
					<div className="flex gap-4">
						<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-amber-700 shadow-sm"><ShieldCheck className="h-5 w-5" aria-hidden="true" /></div>
						<div><h2 className="font-bold text-slate-900">Finalização quando voltar</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">Com a conexão restabelecida, escolha a missa e sincronize as presenças pendentes.</p></div>
					</div>
				</aside>
			</div>
		</main>
	);
}

export default OfflineLanding;
