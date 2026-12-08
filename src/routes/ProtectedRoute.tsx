import { Navigate, Outlet } from "react-router-dom";
import { useAuthContext } from "../context/authContextValue";
import type { Role } from "../data/role/Role";

type ProtectedRouteProps = {
	roles: Role[]
}

function ProtectedRoute({ roles }: ProtectedRouteProps) {
	const { auth, loadingAuth, authError } = useAuthContext();

	if (loadingAuth) {
		return <p role="status">Verificando autenticação...</p>;
	}

	 if (authError) {
			return (
				<div role="alert">
					<p>{authError}</p>
					<button onClick={() => window.location.reload()}>Tentar novamente</button>
				</div>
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