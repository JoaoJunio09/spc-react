import { ArrowRight, CloudUpload, WifiOff } from 'lucide-react';

type Props = { count: number; onContinue: () => void };

function OfflinePendingNotice({ count, onContinue }: Props) {
	return (
		<section className="offline-intro" aria-labelledby="offline-intro-title">
			<div className="offline-intro-icon" aria-hidden="true"><WifiOff size={30} /></div>
			<span className="offline-intro-label">Registros do modo offline</span>
			<h1 id="offline-intro-title">Há presenças pendentes de sincronização</h1>
			<p>Os registros feitos sem conexão estão aguardando a escolha da missa. Selecione a celebração correspondente, confira os catequizandos e finalize o envio das presenças.</p>
			<div className="offline-intro-summary">
				<CloudUpload size={22} aria-hidden="true" />
				<span>{count} {count === 1 ? 'presença pendente' : 'presenças pendentes'}</span>
				<span className="offline-intro-summary-note">Ainda não finalizadas</span>
			</div>
			<button type="button" className="offline-primary-button" onClick={onContinue}>
				Prosseguir para selecionar a missa <ArrowRight size={20} aria-hidden="true" />
			</button>
		</section>
	);
}

export default OfflinePendingNotice;
