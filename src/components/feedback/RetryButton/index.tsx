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
			className="cursor-pointer flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-red-200 bg-white px-4 py-3 text-sm font-bold text-red-700 transition-colors hover:border-red-300 hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
		>
			{label}
		</button>
	);
}

export default RetryButton;
