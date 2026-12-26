import FeedbackMessage from '../../../components/feedback/FeedbackMessage';
import useAuth from '../hooks/useAuth';
import LoginSelect from './LoginSelect';

function LoginCatechist() {
  const {
    catechists,
    loadingCatechists,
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
      <LoginSelect
        id="catechistId"
        label="Seu nome"
        placeholder={loadingCatechists ? 'Carregando catequistas…' : 'Selecione seu nome'}
        value={authCatechistData.catechistId}
        options={catechists.map((catechist) => ({
          value: String(catechist.id),
          label: `${catechist.firstName} ${catechist.lastName}`,
        }))}
        onValueChange={(value) => handleOnSelect('catechistId', value)}
      />

      {!loadingCatechists && catechists.length === 0 && !error && (
        <p role="status" className="text-sm font-semibold text-slate-600">Nenhum catequista cadastrado foi encontrado.</p>
      )}

      <LoginSelect
        id="code"
        label="Paróquia ou comunidade"
        placeholder="Selecione onde atua"
        value={authCatechistData.code}
        options={[
          { value: '0', label: 'São Sebastião' },
          { value: '1', label: 'Divino Espírito Santo' },
        ]}
        onValueChange={(value) => handleOnSelect('code', value)}
      />

      {error && (
        <FeedbackMessage variant="error" role="alert" title="Não foi possível entrar"
          message={error} onRetry={() => void signInCatechist()} retrying={loading} />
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

export default LoginCatechist;
