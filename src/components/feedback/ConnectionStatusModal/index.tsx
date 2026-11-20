import * as Dialog from '@radix-ui/react-dialog';
import { CloudOff, TriangleAlert, WifiOff, X } from 'lucide-react';
import type { ConnectionStatus } from '../../../features/auth/hooks/useStableConnection';
import './index.css';

type ConnectionStatusModalProps = {
	open: boolean;
	status: Exclude<ConnectionStatus, 'online'>;
	onContinueOffline(): void;
	onCancel(): void;
};

function ConnectionStatusModal({
	open,
	status,
	onContinueOffline,
	onCancel,
}: ConnectionStatusModalProps) {
	const isOffline = status === 'offline';
	const title = isOffline ? 'Você está sem conexão' : 'Sua conexão está instável';
	const statusLabel = isOffline ? 'Sem conexão com a internet' : 'Conexão instável';

	return (
		<Dialog.Root open={open} onOpenChange={(nextOpen) => !nextOpen && onCancel()}>
			<Dialog.Portal>
				<Dialog.Overlay className="connection-modal__overlay" />
				<Dialog.Content className="connection-modal__content">
					<div className="connection-modal__header">
						<div className="connection-modal__icon" aria-hidden="true">
							{isOffline ? <WifiOff /> : <TriangleAlert />}
						</div>
						<div className="connection-modal__heading">
							<span className="connection-modal__status">{statusLabel}</span>
							<Dialog.Title>{title}</Dialog.Title>
						</div>
						<Dialog.Close asChild>
							<button type="button" className="connection-modal__close" aria-label="Fechar aviso">
								<X aria-hidden="true" />
							</button>
						</Dialog.Close>
					</div>

					<Dialog.Description className="connection-modal__description">
						O SPC não consegue sincronizar os dados com segurança neste momento.
						Você pode continuar e fazer o registro de presenças offline.
					</Dialog.Description>

					<div className="connection-modal__guidance">
						<CloudOff aria-hidden="true" />
						<div>
							<strong>Antes de continuar</strong>
							<p>Mantenha esta página aberta e, quando a conexão voltar, confira se os registros foram sincronizados.</p>
						</div>
					</div>

					<div className="connection-modal__actions">
						<button type="button" className="connection-modal__cancel" onClick={onCancel}>
							Cancelar e fechar
						</button>
						<button type="button" className="connection-modal__continue" onClick={onContinueOffline}>
							Prosseguir offline
						</button>
					</div>
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	);
}

export default ConnectionStatusModal;
