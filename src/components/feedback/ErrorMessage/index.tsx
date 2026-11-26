import { CircleAlert } from 'lucide-react';
import type { ReactNode } from 'react';

type ErrorMessageProps = {
	title?: string;
	message: string | ReactNode;
};

function ErrorMessage({
	title = 'Não foi possível concluir esta ação',
	message
}: ErrorMessageProps) {
	return (
		<div
			role="alert"
			className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 mt-5 mb-5 text-left"
		>
			<div className="flex items-center gap-3">
				<CircleAlert className="h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
				<div className="font-sans">
					<p className="text-[15px] font-semibold tracking-tight text-red-900">{title}</p>
					<p className="mt-1 text-sm font-normal leading-relaxed text-red-700">{message}</p>
				</div>
			</div>
		</div>
	);
}

export default ErrorMessage;
