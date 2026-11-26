import { CheckCircle2 } from 'lucide-react';
import type { ReactNode } from 'react';

type SuccessMessageProps = {
	title?: string;
	message: string | ReactNode;
	children?: ReactNode;
};

function SuccessMessage({
	title = 'Operação concluída com sucesso',
	message,
	children
}: SuccessMessageProps) {
	return (
		<div
			role="status"
			aria-live="polite"
			className="my-5 w-full rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-left"
		>
			<div className="flex items-center gap-3">
				<CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
				<div className="min-w-0 font-sans">
					<p className="text-[15px] font-semibold tracking-tight text-emerald-950">{title}</p>
					<div className="mt-1 text-sm font-normal leading-relaxed text-emerald-900">{message}</div>
					{children && <div className="mt-3">{children}</div>}
				</div>
			</div>
		</div>
	);
}

export default SuccessMessage;
