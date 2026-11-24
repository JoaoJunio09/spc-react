import { CircleAlert } from 'lucide-react';

type ErrorMessageProps = {
	message: string;
	title?: string;
};

function ErrorMessage({
	message,
	title = 'Não foi possível concluir esta ação'
}: ErrorMessageProps) {
	return (
		<div
			role="alert"
			className="w-full rounded-xl border border-red-200 bg-red-50 px-4 py-3 mt-5 mb-5 text-left"
		>
			<div className="flex items-start gap-3">
				<CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
				<div>
					<p className="text-sm font-extrabold text-red-900">{title}</p>
					<p className="mt-1 text-sm font-medium leading-relaxed text-red-700">{message}</p>
				</div>
			</div>
		</div>
	);
}

export default ErrorMessage;
