import { Navigate } from "react-router-dom";
import { useAuthContext } from "../../context/authContextValue";
import Login from "../../features/auth/components/Login";

function LoginPage() {
	const { auth, loadingAuth, authError } = useAuthContext();

	if (loadingAuth) {
		return <p role="status">Verificando autenticação...</p>
	}

	if (authError) {
		return (
			<div role="alert">
				<p>{authError}</p>
				<button onClick={() => window.location.reload()}>Tentar novamente</button>
			</div>
		)
	}

	if (auth) {
		return <Navigate to='/inicio' replace />
	}

	return <Login />
}

export default LoginPage;