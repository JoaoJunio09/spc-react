import { AlertTriangle, LifeBuoy, RefreshCw, Wifi } from 'lucide-react';
import FeedbackPage, { feedbackActionClassName } from '../FeedbackPage';

function PageError() {
	return (
		<FeedbackPage
			icon={AlertTriangle}
			eyebrow="Algo deu errado"
			title="Não foi possível abrir a página"
			description="O sistema encontrou um problema ao carregar o conteúdo. Aguarde um instante e tente novamente."
			action={
				<button type="button" onClick={() => window.location.reload()} className={`${feedbackActionClassName} cursor-pointer`}>
					<RefreshCw className="h-5 w-5" aria-hidden="true" />
					Tentar novamente
				</button>
			}
			guidance={[
				{ icon: Wifi, title: 'Confira sua conexão', description: 'Verifique se você está conectado à internet e tente recarregar a página.' },
				{ icon: LifeBuoy, title: 'Precisa de ajuda?', description: 'Se o problema continuar, entre em contato com o responsável pelo desenvolvimento e suporte do aplicativo.' },
			]}
		/>
	);
}

export default PageError;
