import { BrowserRouter, Route, Routes } from "react-router-dom";

import CatechumensPage from "../pages/features/CatechumensPage";
import ConfirmPresencePage from "../pages/features/ConfirmPresencePage";
import HomePage from "../pages/features/HomePage";
import LoginPage from "../pages/features/LoginPage";
import MassesPage from "../pages/features/MassesPage";
import OfflinePresencePage from "../pages/features/OfflinePresencePage";
import RegisterPresencePage from "../pages/features/RegisterPresencePage";
import SettingsPage from "../pages/features/SettingsPage";
import StepsAndCatechistsPage from "../pages/features/StepsAndCatechistsPage";
import ConnectionStatusMonitor from "../features/offline/components/ConnectionStatusMonitor";

import { AuthProvider } from "../context/AuthContext";
import { PresenceProvider } from "../context/PresenceContext";
import { StatusBannerProvider } from "../context/StatusBannerContext";
import InternalServerErrorPage from "../pages/errors/InternalServerErrorPage";
import NotFoundPage from "../pages/errors/NotFoundPage";
import UnauthorizedPage from "../pages/errors/UnauthorizedPage";
import IndividualPresencePage from "../pages/features/IndividualPresencePage";
import PresencesPage from "../pages/features/PresencesPage";
import ReleaseV11Page from "../pages/release/ReleaseV11Page";
import ReleaseV1Page from "../pages/release/ReleaseV1Page";
import ReleasesPage from "../pages/release/ReleasesPage";
import ProtectedRoute from "./ProtectedRoute";
import ScrollToTop from "./ScrollToTop";
import PlatformAdmin from "../features/platform/components/PlatformAdmin";

function ParishRoutes() {
	return (
			<AuthProvider>
				<StatusBannerProvider>
					<PresenceProvider>
						<ConnectionStatusMonitor />
						<ScrollToTop />
						<Routes>
							<Route path="/releases" element={<ReleasesPage />} />
							<Route path="/releases/1.0.0" element={<ReleaseV1Page />} />
							<Route path="/releases/1.1.0" element={<ReleaseV11Page />} />

							<Route path="/" element={<LoginPage />} />
							<Route path="/error" element={<InternalServerErrorPage />} />
							<Route path="/unauthorized" element={<UnauthorizedPage />} />
							<Route path="/notfound" element={<NotFoundPage />} />
							
							<Route element={<ProtectedRoute roles={['ROLE_COORDINATOR', 'ROLE_ADMIN', 'ROLE_PRIEST']} />}>
								<Route path="/etapas-e-catequistas" element={<StepsAndCatechistsPage />} />
								<Route path="/missas" element={<MassesPage />} />
							</Route>

							<Route path="/offline" element={<OfflinePresencePage />} />
							<Route path="/offline/registrar-presencas" element={<OfflinePresencePage registration />} />

							<Route element={<ProtectedRoute roles={['ROLE_CATECHIST', 'ROLE_COORDINATOR', 'ROLE_ADMIN', 'ROLE_PRIEST']} />}>
								<Route path="/inicio" element={<HomePage />} />
								<Route path="/catequizandos" element={<CatechumensPage />} />
								<Route path="/presencas/registrar/:massId" element={<RegisterPresencePage />} />
								<Route path="/presencas/confirmar" element={<ConfirmPresencePage />} />
								<Route path="/presencas/confirmar/:massId" element={<ConfirmPresencePage />} />
								<Route path="/presencas" element={<PresencesPage />} />
								<Route path="/presencas/catequizando/:catechumenId" element={<IndividualPresencePage />} />
								<Route path="/configuracoes" element={<SettingsPage />} />
							</Route>

							<Route path="*" element={<NotFoundPage />} />
						</Routes>
					</PresenceProvider>
				</StatusBannerProvider>
			</AuthProvider>
	)
}

// The visual preview is independent from the live application's providers.
// Opening /admin performs no authentication or application API requests.
function RoutesApp() {
    return <BrowserRouter><Routes>
        <Route path="/admin/*" element={<PlatformAdmin />} />
        <Route path="*" element={<ParishRoutes />} />
    </Routes></BrowserRouter>;
}

export default RoutesApp;
