import ErrorBoundary from '../../components/ErrorBoundary';
import Footer from '../../components/layout/footer';
import OfflinePresenceRegistration from '../../features/offline/components/OfflinePresenceRegistration';
import OfflineLanding from '../../features/offline/components/OfflineLanding';

type OfflinePresencePageProps = { registration?: boolean };

function OfflinePresencePage({ registration = false }: OfflinePresencePageProps) {
	return (
		<>
			<ErrorBoundary>
				{registration ? <OfflinePresenceRegistration /> : <OfflineLanding />}
			</ErrorBoundary>
			<Footer />
		</>
	);
}

export default OfflinePresencePage;
