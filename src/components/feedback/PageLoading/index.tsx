import { LoaderCircle } from 'lucide-react';

type PageLoadingProps = {
	title?: string;
	description?: string;
};

function PageLoading({
	title = 'Carregando página',
	description = 'Aguarde um instante enquanto preparamos o conteúdo.'
}: PageLoadingProps) {
	return (
		<main
			role="status"
			aria-live="polite"
			aria-busy="true"
			className="flex min-h-svh w-full items-center justify-center bg-amber-50/60 px-4 py-10 text-slate-900"
		>
			<div className="w-full max-w-md rounded-2xl border border-amber-100 bg-white px-6 py-10 text-center shadow-lg shadow-amber-900/5 sm:px-10">
				<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
					<LoaderCircle className="h-8 w-8 animate-spin motion-reduce:animate-none" aria-hidden="true" />
				</div>
				<h1 className="mt-6 text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
				<p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">{description}</p>
				<div className="mx-auto mt-7 h-1.5 max-w-48 overflow-hidden rounded-full bg-amber-100" aria-hidden="true">
					<div className="h-full w-1/2 animate-pulse rounded-full bg-amber-500 motion-reduce:animate-none" />
				</div>
			</div>
		</main>
	);
}

export default PageLoading;
