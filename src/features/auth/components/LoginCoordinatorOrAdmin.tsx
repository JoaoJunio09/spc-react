import { useState } from 'react';
import FeedbackMessage from '../../../components/feedback/FeedbackMessage';
import RetryButton from '../../../components/feedback/RetryButton';
import useAuth from '../hooks/useAuth';

function LoginCoordinatorOrAdmin() {
	const { signIn, handleOnChange, authCoordinatorOrAdminData, loading, error } = useAuth();
	const [showPassword, setShowPassword] = useState(false);

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		void signIn();
	}

	return (
		<form className="grid min-w-0 gap-4 sm:gap-5" onSubmit={handleSubmit}>
			<div>
				<label htmlFor="username" className="mb-2 block text-sm font-extrabold text-slate-800">
					Usuário
				</label>
				<input
					type="text"
					name="username"
					id="username"
					required
					autoComplete="username"
					autoCapitalize="none"
					spellCheck="false"
					value={authCoordinatorOrAdminData.username}
					onChange={handleOnChange}
					className="min-h-14 w-full rounded-lg border border-slate-400 bg-slate-50 px-4 py-3 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
				/>
			</div>

			<div>
				<label htmlFor="password" className="mb-2 block text-sm font-extrabold text-slate-800">
					Senha
				</label>
				<div className="flex min-w-0 gap-2">
					<input
						type={showPassword ? 'text' : 'password'}
						name="password"
						id="password"
						required
						autoComplete="current-password"
						value={authCoordinatorOrAdminData.password}
						onChange={handleOnChange}
						className="min-h-14 w-full min-w-0 flex-1 rounded-lg border border-slate-400 bg-slate-50 px-3 py-3 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 sm:px-4"
					/>
					<button
						type="button"
						onClick={() => setShowPassword((current) => !current)}
						className="min-h-14 min-w-23 shrink-0 cursor-pointer rounded-lg border border-slate-400 px-3 text-sm font-bold text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
						aria-controls="password"
					>
						{showPassword ? 'Ocultar' : 'Mostrar'}<span className="sr-only"> senha</span>
					</button>
				</div>
			</div>

			{error && (
				<div className="grid gap-2">
					<FeedbackMessage variant="error" role="alert" title="Não foi possível entrar" message={error} />
					<RetryButton onRetry={() => void signIn()} disabled={loading} />
				</div>
			)}

			<button
        disabled={loading}
        type="submit"
        className="min-h-14 w-full cursor-pointer rounded-lg bg-amber-500 px-5 text-base font-extrabold text-white transition-colors hover:bg-amber-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 disabled:cursor-not-allowed disabled:opacity-65"
      >
        {loading ? 'Entrando…' : 'Entrar no SPC'}
      </button>
		</form>
	);
}

export default LoginCoordinatorOrAdmin;
