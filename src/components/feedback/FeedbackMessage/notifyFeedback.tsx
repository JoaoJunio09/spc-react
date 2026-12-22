import { toast } from 'react-toastify';
import FeedbackMessage, { type FeedbackVariant } from './index';

type Notification = {
  variant: FeedbackVariant;
  title: string;
  message: string;
  onRetry?: () => void;
};

export function notifyFeedback({ variant, title, message, onRetry }: Notification) {
  return toast(
    <FeedbackMessage
      variant={variant}
      role={variant === 'error' ? 'alert' : 'status'}
      title={title}
      message={message}
      onRetry={onRetry}
    />,
    { type: variant, icon: false, className: 'feedback-toast' }
  );
}
