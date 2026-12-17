import { LoaderCircle } from 'lucide-react';

function PageLoading() {
	return (
		<main
			role="status"
			aria-live="polite"
			aria-busy="true"
			className="flex min-h-svh w-full flex-col items-center justify-center gap-5 bg-amber-50/60 px-4 text-amber-700"
		>
			<LoaderCircle className="h-12 w-12 animate-spin motion-reduce:animate-none" aria-hidden="true" />
			<p className="text-lg font-medium tracking-wide">Carregando...</p>
		</main>
	);
}

export default PageLoading;
