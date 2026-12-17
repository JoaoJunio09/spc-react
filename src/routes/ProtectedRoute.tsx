import { Navigate, Outlet } from "react-router-dom";
import { useAuthContext } from "../context/authContextValue";
import type { Role } from "../data/role/Role";
import PageLoading from "../components/feedback/PageLoading";
import PageError from "../components/feedback/PageError";

type ProtectedRouteProps = {
	roles: Role[]
}

function ProtectedRoute({ roles }: ProtectedRouteProps) {
	const { auth, loadingAuth, authError } = useAuthContext();

	if (loadingAuth) {
		return <PageLoading />;
	}

	if (authError) {
		return <PageError />;
	}

	if (!auth) return <Navigate to="/" replace />;

	const hasPermission = roles.some(role => auth?.roles.includes(role));

	if (!hasPermission) {
		return <Navigate to='/unauthorized' replace />
	}

	return <Outlet />
}

export default ProtectedRoute;
