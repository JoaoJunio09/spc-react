import { ArrowLeft, LifeBuoy, LockKeyhole, UserRoundCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import FeedbackPage, { feedbackActionClassName } from '../../components/feedback/FeedbackPage';

function UnauthorizedPage() {
	return (
		<FeedbackPage
			icon={LockKeyhole}
			eyebrow="Erro 403"
			title="Acesso não autorizado"
			description="Sua conta não tem permissão para acessar esta página. Volte ao início ou peça ajuda se acreditar que isso é um engano."
			action={
				<Link to="/" className={feedbackActionClassName}>
					<ArrowLeft className="h-5 w-5" aria-hidden="true" />
					Voltar ao início
				</Link>
			}
			guidance={[
				{ icon: UserRoundCheck, title: 'Confira sua conta', description: 'Verifique se você está usando a conta correta para acessar esta área.' },
				{ icon: LifeBuoy, title: 'Precisa de acesso?', description: 'Se você acredita que deveria ter permissão, entre em contato com o responsável pelo desenvolvimento e suporte do aplicativo.' },
			]}
		/>
	);
}

export default UnauthorizedPage;
