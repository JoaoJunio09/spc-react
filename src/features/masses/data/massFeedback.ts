import type { FeedbackVariant } from '../../../components/feedback/FeedbackMessage';

export type MassFeedback = {
  variant: FeedbackVariant;
  title: string;
  message: string;
};
