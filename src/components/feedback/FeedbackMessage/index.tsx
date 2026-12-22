import { Info, RotateCw } from 'lucide-react';
import type { ReactNode } from 'react';

export type FeedbackVariant = 'error' | 'success' | 'warning' | 'info';

type FeedbackMessageProps = {
  title: string;
  message: ReactNode;
  children?: ReactNode;
  variant: FeedbackVariant;
  role?: 'alert' | 'status';
  onRetry?: () => void;
  retrying?: boolean;
};

const colors: Record<FeedbackVariant, string> = {
  error: 'border-red-200 bg-red-50 text-red-900 [&_svg]:text-red-600 [&_.feedback-message-body]:text-red-700',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-950 [&_svg]:text-emerald-700 [&_.feedback-message-body]:text-emerald-900',
  warning: 'border-amber-200 bg-amber-50 text-amber-950 [&_svg]:text-amber-700 [&_.feedback-message-body]:text-amber-900',
  info: 'border-sky-200 bg-sky-50 text-sky-950 [&_svg]:text-sky-700 [&_.feedback-message-body]:text-sky-900',
};

function FeedbackMessage({ title, message, children, variant, role = 'status', onRetry, retrying = false }: FeedbackMessageProps) {
  return (
    <div role={role} aria-live={role === 'status' ? 'polite' : undefined} className={`my-5 w-full rounded-xl border px-4 py-3 text-left ${colors[variant]}`}>
      <div className="flex items-start gap-3">
        <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <div className="min-w-0 font-sans">
          <p className="text-[15px] font-semibold tracking-tight">{title}</p>
          <div className="feedback-message-body mt-1 text-sm font-normal leading-relaxed">{message}</div>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              disabled={retrying}
              className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-current px-4 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RotateCw size={16} aria-hidden="true" className={retrying ? 'motion-safe:animate-spin' : undefined} />
              {retrying ? 'Tentando novamente…' : 'Tentar novamente'}
            </button>
          )}
          {children && <div className="mt-3">{children}</div>}
        </div>
      </div>
    </div>
  );
}

export default FeedbackMessage;
