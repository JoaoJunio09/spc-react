import { ArrowDownRight, ArrowRight, CalendarDays, Check, HeartHandshake } from 'lucide-react';
import { useState } from 'react';
import useStableConnection from '../hooks/useStableConnection';
import '../styles/newHome.css';
import LoginCatechist from './LoginCatechist';
import LoginCoordinatorOrAdmin from './LoginCoordinatorOrAdmin';
import LoginSelector from './LoginSelector';

export type SelectorType = 'Catechist' | 'Coordinator' | 'Admin' | null;

export type onLoginSelectorProps = {
  onSelectLogin: (param: SelectorType) => void;
  roleCoordinatorOrAdmin?: 'Coordenação' | 'Pároco';
};

function Login() {
  const [selector, setSelector] = useState<SelectorType>(null);

  function handleSelect(selected: SelectorType) {
    setSelector(selected);
  }

  function renderAccess() {
    if (selector === 'Catechist') {
      return <LoginCatechist onSelectLogin={handleSelect} />;
    }
    if (selector === 'Coordinator' || selector === 'Admin') {
      return (
        <LoginCoordinatorOrAdmin
          onSelectLogin={handleSelect}
          roleCoordinatorOrAdmin={selector === 'Coordinator' ? 'Coordenação' : 'Pároco'}
        />
      );
    }
    return <LoginSelector onSelectLogin={handleSelect} />;
  }

  const status = useStableConnection();

  if (status === 'online') {
    console.log('On-line');
  } else if (status === 'unstable') {
    console.log('Conexão instável');
  } else {
    console.log('Sem conexão')
  }

  return (
    <div className="spc-new-home">
      <header className="spc-new-home__header">
        <a href="#inicio" className="spc-new-home__brand" aria-label="SPC — voltar ao início">
          <span className="spc-new-home__brand-name">spc<span>.</span></span>
          <span className="spc-new-home__brand-detail">Sistema de Presença<br />da Catequese</span>
        </a>
        <a href="#acesso" className="spc-new-home__header-action">Acessar <ArrowRight size={17} /></a>
      </header>

      <main>
        <section className="spc-new-home__hero" id="inicio" aria-labelledby="spc-hero-title">
          <div className="spc-new-home__hero-copy">
            <span className="spc-new-home__eyebrow"><span className="spc-new-home__eyebrow-line" /> Feito para a catequese</span>
            <h1 id="spc-hero-title">Cada encontro<br />é um <span>novo começo.</span></h1>
            <p>Um espaço para organizar a caminhada, registrar presenças e acompanhar cada catequizando de perto.</p>
            <div className="spc-new-home__hero-actions">
              <a href="#acesso" className="spc-new-home__primary-action">Entrar no SPC <ArrowRight size={19} /></a>
              <a href="#recursos" className="spc-new-home__secondary-action">Explorar a página <ArrowDownRight size={18} /></a>
            </div>
            <div className="spc-new-home__hero-caption"><span className="spc-new-home__caption-icon"><HeartHandshake size={18} /></span> Tecnologia a serviço de quem cuida.</div>
          </div>

          <div className="spc-new-home__art" aria-hidden="true">
            <div className="spc-new-home__art-sun" />
            <div className="spc-new-home__art-arch">
              <div className="spc-new-home__art-cross" />
              <span>Presença em cada passo</span>
            </div>
            <div className="spc-new-home__art-card spc-new-home__art-card--calendar">
              <div className="spc-new-home__art-card-head"><CalendarDays size={17} /> Encontros</div>
              <div className="spc-new-home__art-calendar"><i>SEG</i><i>TER</i><i>QUA</i><i>QUI</i><i>SEX</i><i>SÁB</i><i>DOM</i><b>·</b><b>·</b><b>·</b><b>·</b><b>·</b><b className="is-active">✓</b><b>·</b></div>
            </div>
            <div className="spc-new-home__art-card spc-new-home__art-card--presence">
              <span className="spc-new-home__art-check"><Check size={18} strokeWidth={3} /></span>
              <div><strong>Presenças</strong><small>Uma caminhada acompanhada</small></div>
            </div>
            <div className="spc-new-home__art-lines" />
          </div>
        </section>

        <section className="spc-new-home__features" id="recursos" aria-label="O que você pode fazer no SPC">
          <div className="spc-new-home__features-inner">
            <div><span>01 / ORGANIZE</span><strong>Encontros em ordem.</strong><p>Mais clareza para o dia a dia da catequese.</p></div>
            <div><span>02 / REGISTRE</span><strong>Presenças sem complicar.</strong><p>Registros simples para cada celebração.</p></div>
            <div><span>03 / ACOMPANHE</span><strong>Olhe para cada história.</strong><p>Informações para acompanhar a caminhada.</p></div>
          </div>
        </section>

        <section className="spc-new-home__access" id="acesso" aria-labelledby="spc-access-title">
          <div className="spc-new-home__access-heading">
            <span className="spc-new-home__section-kicker">ÁREA DE ACESSO</span>
            <h2 id="spc-access-title">Seu lugar na catequese começa aqui.</h2>
            <p>{selector ? 'Informe seus dados para continuar.' : 'Escolha seu perfil para continuar.'}</p>
          </div>
          <div className="spc-new-home__access-content">{renderAccess()}</div>
        </section>
      </main>

      <footer className="spc-new-home__footer">
        <span><strong>spc.</strong> Sistema de Presença da Catequese</span>
        <span>Feito para caminhar junto.</span>
      </footer>
    </div>
  );
}

export default Login;
