import { BrowserRouter, Route, Routes } from "react-router-dom";

import CatechumensPage from "../pages/features/CatechumensPage";
import ConfirmPresencePage from "../pages/features/ConfirmPresencePage";
import HomePage from "../pages/features/HomePage";
import LoginPage from "../pages/features/LoginPage";
import MassesPage from "../pages/features/MassesPage";
import MassEditorPage from "../pages/features/MassEditorPage";
import OfflinePresencePage from "../pages/features/OfflinePresencePage";
import RegisterPresencePage from "../pages/features/RegisterPresencePage";
import SettingsPage from "../pages/features/SettingsPage";
import SecurityPage from "../pages/features/SecurityPage";
import StepsAndCatechistsPage from "../pages/features/StepsAndCatechistsPage";
import StepsAndCatechistsDetailsPage from "../pages/features/StepsAndCatechistsDetailsPage";
import ConnectionStatusMonitor from "../features/offline/components/ConnectionStatusMonitor";

import { AuthProvider } from "../context/AuthContext";
import { PresenceProvider } from "../context/PresenceContext";
import PageError from "../components/feedback/PageError";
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
import QuickActions from "../features/quickActions/components/QuickActions";

function ParishRoutes() {
	return (
		<AuthProvider>
			<PresenceProvider>
				<ConnectionStatusMonitor />
				<ScrollToTop />
				<QuickActions />
				<Routes>
					<Route path="/releases" element={<ReleasesPage />} />
					<Route path="/releases/1.0.0" element={<ReleaseV1Page />} />
					<Route path="/releases/1.1.0" element={<ReleaseV11Page />} />

					<Route path="/" element={<LoginPage />} />
					<Route path="/error" element={<PageError />} />
					<Route path="/unauthorized" element={<UnauthorizedPage />} />
					<Route path="/notfound" element={<NotFoundPage />} />
					
					<Route element={<ProtectedRoute roles={['ROLE_COORDINATOR', 'ROLE_ADMIN', 'ROLE_PRIEST']} />}>
						<Route path="/etapas-e-catequistas" element={<StepsAndCatechistsPage />} />
						<Route path="/etapas-e-catequistas/turmas/:id" element={<StepsAndCatechistsDetailsPage kind="step" />} />
						<Route path="/etapas-e-catequistas/catequistas/:id" element={<StepsAndCatechistsDetailsPage kind="catechist" />} />
						<Route path="/missas" element={<MassesPage />} />
						<Route path="/missas/criar" element={<MassEditorPage mode="create" />} />
						<Route path="/missas/editar" element={<MassEditorPage mode="edit" />} />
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
						<Route path="/configuracoes/seguranca" element={<SecurityPage />} />
					</Route>
					<Route path="*" element={<NotFoundPage />} />
				</Routes>
			</PresenceProvider>
		</AuthProvider>
	)
}

function AdminRoutes() {
	return (
		<AuthProvider>
			<ScrollToTop />
			<Routes>
				<Route path="/admin" element={<PlatformAdmin />} />
			</Routes>
		</AuthProvider>
	)
}

export default function RoutesApp() {
	return <BrowserRouter><Routes>
		<Route path="/admin/*" element={<AdminRoutes />} />
		<Route path="*" element={<ParishRoutes />} />
	</Routes></BrowserRouter>;
}
