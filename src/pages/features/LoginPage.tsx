import { Navigate } from "react-router-dom";
import { useAuthContext } from "../../context/authContextValue";
import Login from "../../features/auth/components/Login";
import PageLoading from "../../components/feedback/PageLoading";
import PageError from "../../components/feedback/PageError";

function LoginPage() {
	const { auth, loadingAuth, authError } = useAuthContext();

	if (loadingAuth) {
		return <PageLoading />;
	}

	if (authError) {
		return <PageError />;
	}

	if (auth) {
		return <Navigate to='/inicio' replace />
	}

	return <Login />
}

export default LoginPage;
