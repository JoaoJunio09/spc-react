import { Navigate, Outlet } from "react-router-dom";
import { useAuthContext } from "../context/authContextValue";
import type { Role } from "../data/role/Role";
import PageLoading from "../components/feedback/PageLoading";
import FeedbackMessage from "../components/feedback/FeedbackMessage";
import RetryButton from "../components/feedback/RetryButton";

type ProtectedRouteProps = {
	roles: Role[]
}

function ProtectedRoute({ roles }: ProtectedRouteProps) {
	const { auth, loadingAuth, authError } = useAuthContext();

	if (loadingAuth) {
		return <PageLoading title="Aguarde um instante" description="Estamos preparando a página." />;
	}

	if (authError) {
		return (
			<main className="flex min-h-svh w-full items-center justify-center bg-amber-50/60 px-4 py-10">
				<div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-900/5 sm:p-8">
					<h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Não foi possível abrir a página</h1>
					<p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">Tente novamente em alguns instantes.</p>
					<FeedbackMessage variant="error" role="alert" title="Algo deu errado" message="Se o problema persistir, entre em contato com o suporte." />
					<RetryButton onRetry={() => window.location.reload()} />
				</div>
			</main>
		);
	}

	if (!auth) return <Navigate to="/" replace />;

	const hasPermission = roles.some(role => auth?.roles.includes(role));

	if (!hasPermission) {
		return <Navigate to='/unauthorized' replace />
	}

	return <Outlet />
}

export default ProtectedRoute;
