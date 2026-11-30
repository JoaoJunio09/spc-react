import { XCircle } from "lucide-react";

type EmptyStateProps = {
	title?: string;
	message?: string;
};

function EmptyState({
	title = 'Nenhum catequizando encontrado',
	message = 'Não há registros correspondentes para o filtro ou termo pesquisado.'
}: EmptyStateProps) {
	return (
		<section className="mb-16">
			<div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-8 py-16 text-center">
				<div className="flex size-16 items-center justify-center rounded-full bg-[#F1F5F9] text-[#94A3B8]">
					<XCircle className="size-8" />
				</div>

				<div>
					<h4 className="mb-1.5 text-xl font-bold text-[var(--text-main)]">
						{title}
					</h4>

					<p className="mx-auto max-w-xs text-[0.95rem] text-[var(--text-muted)]">
						{message}
					</p>
				</div>
			</div>
    </section>
	)
}

export default EmptyState;
