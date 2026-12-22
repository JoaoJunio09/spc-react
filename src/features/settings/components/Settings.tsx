import { CircleUserRound, LockKeyhole, LogOut } from 'lucide-react';
import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import FeedbackMessage from '../../../components/feedback/FeedbackMessage';
import { useAuthContext } from '../../../context/authContextValue';
import './settings.css';

function roleLabel(roles: string[]) {
  if (roles.includes('ROLE_PRIEST')) return 'Pároco';
  if (roles.includes('ROLE_ADMIN')) return 'Administrador';
  if (roles.includes('ROLE_COORDINATOR')) return 'Coordenação';
  return 'Catequista';
}

function unitLabel(unit?: string) {
  if (unit === 'SAO_SEBASTIAO') return 'Paróquia São Sebastião';
  if (unit === 'DIVINO_ESPIRITO_SANTO') return 'Comunidade Divino Espírito Santo';
  return unit ?? 'Acesso geral da paróquia';
}

export default function Settings({ security = false }: { security?: boolean }) {
  const { auth, logout } = useAuthContext();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState('');
  if (!auth) return null;

  async function signOut() {
    setLoggingOut(true);
    setError('');
    try {
      await logout();
    } catch {
      setError('Não foi possível sair da conta. Tente novamente.');
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <main className="account-settings">
      <div className="account-settings__shell">
        <header className="page-heading"><h1>Configurações</h1><p>Gerencie sua conta e seu acesso.</p></header>
        <div className="account-settings__layout">
          <nav aria-label="Configurações da conta" className="account-settings__nav">
            <NavLink to="/configuracoes" end><CircleUserRound size={19} /> Geral da conta</NavLink>
            <NavLink to="/configuracoes/seguranca"><LockKeyhole size={19} /> Segurança</NavLink>
          </nav>
          <div className="account-settings__content">
            {security ? (
              <section className="account-settings__card">
                <h2>Segurança</h2>
                <p>Gerencie a senha de acesso à sua conta.</p>
                <button type="button" disabled className="account-settings__disabled">Alterar senha</button>
                <p>A alteração de senha estará disponível em breve.</p>
              </section>
            ) : (
              <section className="account-settings__card">
                <h2>Geral da conta</h2>
                <p>Confira os dados da sua conta.</p>
                <dl className="account-settings__details">
                  <div><dt>Nome completo</dt><dd>{auth.fullName}</dd></div>
                  <div><dt>Usuário</dt><dd>{auth.username}</dd></div>
                  <div><dt>Perfil</dt><dd>{roleLabel(auth.roles)}</dd></div>
                  <div><dt>Unidade</dt><dd>{unitLabel(auth.communityOrParish)}</dd></div>
                </dl>
              </section>
            )}
            {!security && <section className="account-settings__card settings-danger">
              <h2>Sair da conta</h2>
              <p>Encerre sua sessão neste dispositivo.</p>
              {error && <FeedbackMessage variant="error" role="alert" title="Erro ao sair" message={error} />}
              <button type="button" onClick={() => void signOut()} disabled={loggingOut}>
                <LogOut size={18} /> {loggingOut ? 'Saindo...' : 'Sair da conta'}
              </button>
            </section>}
          </div>
        </div>
      </div>
    </main>
  );
}
