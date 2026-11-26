import type { ReactNode } from 'react';
import { TriangleAlert } from 'lucide-react';

type WarningMessageProps = {
	title?: string;
	message: string | ReactNode;
	children?: ReactNode;
};

function WarningMessage({
	title = 'Atenção',
	message,
	children
}: WarningMessageProps) {
	return (
		<div role="alert" className="my-5 w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left">
			<div className="flex items-center gap-3">
				<TriangleAlert className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
				<div className="min-w-0 font-sans">
					<p className="text-[15px] font-semibold tracking-tight text-amber-950">{title}</p>
					<div className="mt-1 text-sm font-normal leading-relaxed text-amber-900">{message}</div>
					{children && <div className="mt-3">{children}</div>}
				</div>
			</div>
		</div>
	);
}

export default WarningMessage;
