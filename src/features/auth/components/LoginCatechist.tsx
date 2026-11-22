import { ChevronDown } from 'lucide-react';
import ErrorMessage from '../../../components/feedback/ErrorMessage';
import RetryButton from '../../../components/feedback/RetryButton';
import useAuth from '../hooks/useAuth';

function LoginCatechist() {
	const {
		catechists,
		signInCatechist,
		handleOnSelect,
		authCatechistData,
		loading,
		error,
	} = useAuth({ loadCatechistOptions: true });

	function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault();
		void signInCatechist();
	}

	return (
		<form className="grid gap-5" onSubmit={handleSubmit}>
			<div>
				<label htmlFor="catechistId" className="mb-2 block text-sm font-extrabold text-slate-800">
					Seu nome
				</label>
				<div className="relative">
					<select
						id="catechistId"
						name="catechistId"
						required
						value={authCatechistData.catechistId}
						onChange={handleOnSelect}
						className="min-h-14 w-full appearance-none rounded-lg border border-slate-400 bg-slate-50 py-2 px-4 pr-10 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
					>
						<option value="" disabled>Selecione seu nome</option>
						{catechists.map((catechist) => (
							<option key={catechist.id} value={catechist.id}>
								{catechist.firstName} {catechist.lastName}
							</option>
						))}
					</select>
					<ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
				</div>
			</div>

			<div>
				<label htmlFor="code" className="mb-2 block text-sm font-extrabold text-slate-800">
					Paróquia ou comunidade
				</label>
				<div className="relative">
					<select
						id="code"
						name="code"
						required
						value={authCatechistData.code}
						onChange={handleOnSelect}
						className="min-h-14 w-full appearance-none rounded-lg border border-slate-400 bg-slate-50 py-2 px-4 pr-10 text-base text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
					>
						<option value="" disabled>Selecione onde atua</option>
						<option value="0">São Sebastião</option>
						<option value="1">Divino Espírito Santo</option>
					</select>
					<ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" aria-hidden="true" />
				</div>
			</div>

			{error && (
				<div className="grid gap-2">
					<ErrorMessage title="Não foi possível entrar" message={error} />
					<RetryButton onRetry={() => void signInCatechist()} disabled={loading} />
				</div>
			)}

			<button
				disabled={loading}
				type="submit"
				className="min-h-14 w-full cursor-pointer rounded-lg bg-amber-400 px-5 text-base font-extrabold text-slate-950 transition-colors hover:bg-amber-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800 disabled:cursor-not-allowed disabled:opacity-65"
			>
				{loading ? 'Entrando…' : 'Entrar no SPC'}
			</button>
		</form>
	);
}

export default LoginCatechist;
