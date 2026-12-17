import { ArrowLeft, Compass, LifeBuoy, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import FeedbackPage, { feedbackActionClassName } from '../../components/feedback/FeedbackPage';

function NotFoundPage() {
	return (
		<FeedbackPage
			icon={Compass}
			eyebrow="Erro 404"
			title="Página não encontrada"
			description="Não encontramos a página que você tentou abrir. O endereço pode estar incorreto ou ter mudado."
			action={
				<Link to="/" className={feedbackActionClassName}>
					<ArrowLeft className="h-5 w-5" aria-hidden="true" />
					Voltar ao início
				</Link>
			}
			guidance={[
				{ icon: Search, title: 'Confira o endereço', description: 'Verifique se o link foi digitado corretamente e tente abrir a página novamente.' },
				{ icon: LifeBuoy, title: 'Precisa de ajuda?', description: 'Se você acredita que esta página deveria estar disponível, entre em contato com o responsável pelo desenvolvimento e suporte do aplicativo.' },
			]}
		/>
	);
}

export default NotFoundPage;
