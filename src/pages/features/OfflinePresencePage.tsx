import ErrorBoundary from '../../components/ErrorBoundary';
import Footer from '../../components/layout/footer';
import OfflinePresenceRegistration from '../../features/offline/components/OfflinePresenceRegistration';

function OfflinePresencePage() {
	return (
		<>
			<ErrorBoundary>
				<OfflinePresenceRegistration />
			</ErrorBoundary>
			<Footer />
		</>
	);
}

export default OfflinePresencePage;
