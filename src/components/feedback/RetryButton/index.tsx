import { RotateCcw } from 'lucide-react';

type RetryButtonProps = {
	onRetry?: () => void;
	label?: string;
	disabled?: boolean;
};

function RetryButton({
	onRetry,
	label = 'Tentar novamente',
	disabled = false
}: RetryButtonProps) {
	return (
		<button
			type="button"
			disabled={disabled}
			onClick={onRetry}
			className="w-full rounded-xl border-[1.5px] border-red-200 bg-white py-3 text-sm font-bold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 flex items-center justify-center gap-2"
		>
			<RotateCcw className="h-4 w-4" />
			{label}
		</button>
	);
}

export default RetryButton;
