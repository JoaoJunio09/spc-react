import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import FeedbackMessage from '../../../components/feedback/FeedbackMessage';

type Props = {
  title?: string;
  message?: string;
  onRetry: () => void;
  retrying?: boolean;
};

export default function CatechumenNotFound({ title, message, onRetry, retrying = false }: Props) {
  return (
    <FeedbackMessage
      variant="error"
      role="alert"
      title={title ?? 'Catequizando não encontrado'}
      message={message ?? 'Não foi possível carregar os dados deste catequizando. Ele pode ter sido removido ou houve uma falha na conexão.'}
      onRetry={onRetry}
      retrying={retrying}
    >
      <Link to="/catequizandos" className="inline-flex min-h-11 items-center gap-2 font-semibold underline">
        <ArrowLeft size={16} aria-hidden="true" /> Voltar
      </Link>
    </FeedbackMessage>
  );
}
