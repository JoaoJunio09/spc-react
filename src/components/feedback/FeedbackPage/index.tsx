import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import logoImg from '../../../assets/brasao_paroquia.png';

type Guidance = {
	icon: LucideIcon;
	title: string;
	description: string;
};

type FeedbackPageProps = {
	icon: LucideIcon;
	eyebrow: string;
	title: string;
	description: string;
	action: ReactNode;
	guidance: Guidance[];
};

function FeedbackPage({ icon: Icon, eyebrow, title, description, action, guidance }: FeedbackPageProps) {
	return (
		<div className="flex min-h-svh w-full flex-col bg-gradient-to-br from-amber-50 via-white to-slate-50 text-slate-900">
			<header className="sticky top-0 z-30 border-b-4 border-amber-400 bg-white shadow-sm">
				<div className="mx-auto flex h-16 w-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
					<img src={logoImg} alt="Brasão da Paróquia São Sebastião" className="h-11 w-auto" />
				</div>
			</header>

			<main className="relative isolate flex flex-1 overflow-hidden">
				<div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-amber-200/30 blur-3xl" aria-hidden="true" />
				<div className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-orange-100/50 blur-3xl" aria-hidden="true" />

				<div className="relative mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-6 py-16 sm:px-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)] lg:gap-20 lg:px-16">
					<section className="text-center" aria-labelledby="feedback-page-title">
						<div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 text-amber-700 ring-8 ring-amber-100/40" aria-hidden="true">
							<Icon className="h-10 w-10" strokeWidth={1.75} />
						</div>
						<p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-amber-700">{eyebrow}</p>
						<h1 id="feedback-page-title" className="mx-auto max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">{title}</h1>
						<p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-600">{description}</p>
						<div className="mt-9">{action}</div>
					</section>

					<aside className="rounded-3xl border border-amber-100 bg-white/75 p-6 shadow-sm shadow-amber-900/5 sm:p-8" aria-label="Orientações">
						<h2 className="text-xl font-semibold">O que você pode fazer</h2>
						<div className="mt-7 space-y-7">
							{guidance.map(({ icon: GuidanceIcon, title: guidanceTitle, description: guidanceDescription }) => (
								<div className="flex gap-4" key={guidanceTitle}>
									<span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700"><GuidanceIcon className="h-5 w-5" aria-hidden="true" /></span>
									<div>
										<h3 className="font-semibold">{guidanceTitle}</h3>
										<p className="mt-1 text-sm leading-relaxed text-slate-600">{guidanceDescription}</p>
									</div>
								</div>
							))}
						</div>
					</aside>
				</div>
			</main>
		</div>
	);
}

export const feedbackActionClassName = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700';

export default FeedbackPage;
