import FeedbackMessage from '../../../components/feedback/FeedbackMessage';
import RetryButton from '../../../components/feedback/RetryButton';
import useAuth from '../hooks/useAuth';
import LoginSelect from './LoginSelect';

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
      <LoginSelect
        id="catechistId"
        label="Seu nome"
        placeholder="Selecione seu nome"
        value={authCatechistData.catechistId}
        options={catechists.map((catechist) => ({
          value: String(catechist.id),
          label: `${catechist.firstName} ${catechist.lastName}`,
        }))}
        onValueChange={(value) => handleOnSelect('catechistId', value)}
      />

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
        <div className="grid gap-2">
          <FeedbackMessage variant="error" role="alert" title="Não foi possível entrar" message={error} />
          <RetryButton onRetry={() => void signInCatechist()} disabled={loading} />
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

export default LoginCatechist;
