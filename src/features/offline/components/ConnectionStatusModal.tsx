import * as Dialog from '@radix-ui/react-dialog';
import { CloudOff, TriangleAlert, WifiOff, X } from 'lucide-react';
import './connectionStatusModal.css';

type ConnectionStatus = 'unstable' | 'offline';

type ConnectionStatusModalProps = {
	open: boolean;
	status: ConnectionStatus;
	onOpenChange(open: boolean): void;
	onContinueOffline(): void;
};

function ConnectionStatusModal({
	open,
	status,
	onOpenChange,
	onContinueOffline,
}: ConnectionStatusModalProps) {
	const isOffline = status === 'offline';
	const title = isOffline ? 'Você está sem conexão' : 'Sua conexão está instável';
	const statusLabel = isOffline ? 'Sem conexão com a internet' : 'Conexão instável';

	return (
		<Dialog.Root open={open} onOpenChange={onOpenChange}>
			<Dialog.Portal>
				<Dialog.Overlay className="connection-status-modal__overlay" />
				<Dialog.Content className="connection-status-modal__content">
					<div className="connection-status-modal__header">
						<div className="connection-status-modal__icon" aria-hidden="true">
							{isOffline ? <WifiOff /> : <TriangleAlert />}
						</div>

						<div className="connection-status-modal__heading">
							<span className="connection-status-modal__status">{statusLabel}</span>
							<Dialog.Title>{title}</Dialog.Title>
						</div>

						<Dialog.Close asChild>
							<button
								type="button"
								className="connection-status-modal__close"
								aria-label="Fechar aviso"
							>
								<X aria-hidden="true" />
							</button>
						</Dialog.Close>
					</div>

					<Dialog.Description className="connection-status-modal__description">
						O SPC não consegue sincronizar os dados neste momento. Você pode
						continuar e realizar o registro de presenças offline.
					</Dialog.Description>

					<div className="connection-status-modal__guidance">
						<CloudOff aria-hidden="true" />
						<div>
							<strong>Registro offline</strong>
							<p>
								Mantenha esta página aberta e confira a sincronização dos registros
								quando a conexão voltar.
							</p>
						</div>
					</div>

					<div className="connection-status-modal__actions">
						<Dialog.Close asChild>
							<button type="button" className="connection-status-modal__cancel">
								Cancelar e fechar
							</button>
						</Dialog.Close>

						<Dialog.Close asChild>
							<button
								type="button"
								className="connection-status-modal__continue"
								onClick={onContinueOffline}
							>
								Prosseguir offline
							</button>
						</Dialog.Close>
					</div>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}

export default ConnectionStatusModal;
