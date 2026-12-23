import * as Dialog from '@radix-ui/react-dialog';
import { ArrowUpRight, CalendarPlus, ClipboardCheck, Plus, Zap } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthContext } from '../../../context/authContextValue';
import '../styles/quickActions.css';

function QuickActionsDrawer({ canRegisterMass }: { canRegisterMass: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="quick-actions-toggle" aria-label="Abrir ações rápidas">
        <Plus size={28} aria-hidden="true" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="quick-actions-overlay" />
        <Dialog.Content className="quick-actions-drawer">
          <div className="quick-actions-scroll">
            <div className="quick-actions-container">
              <div className="quick-actions-top">
                <span className="quick-actions-eyebrow"><Zap size={17} aria-hidden="true" /> SPC</span>
                <Dialog.Close className="quick-actions-exit">Sair das ações rápidas</Dialog.Close>
              </div>

              <header className="quick-actions-heading">
                <Dialog.Title>Ações rápidas</Dialog.Title>
                <Dialog.Description>O que você deseja fazer agora?</Dialog.Description>
              </header>

              <nav aria-label="Ações rápidas" className="quick-actions-list">
                <Link to="/offline/registrar-presencas" className="quick-actions-item">
                  <span className="quick-actions-icon"><Zap size={24} aria-hidden="true" /></span>
                  <span className="quick-actions-copy">
                    <strong>Registrar presença rápido</strong>
                    <span>Marque as presenças neste dispositivo e selecione a missa depois.</span>
                  </span>
                  <ArrowUpRight size={22} aria-hidden="true" />
                </Link>

                {canRegisterMass ? (
                  <Link to="/missas/criar" className="quick-actions-item">
                    <span className="quick-actions-icon"><CalendarPlus size={24} aria-hidden="true" /></span>
                    <span className="quick-actions-copy">
                      <strong>Registrar Missa</strong>
                      <span>Adicione uma celebração ao calendário da comunidade.</span>
                    </span>
                    <ArrowUpRight size={22} aria-hidden="true" />
                  </Link>
                ) : (
                  <button type="button" className="quick-actions-item" disabled>
                    <span className="quick-actions-icon"><CalendarPlus size={24} aria-hidden="true" /></span>
                    <span className="quick-actions-copy">
                      <strong>Registrar Missa</strong>
                      <span>Disponível para coordenação e administração.</span>
                    </span>
                  </button>
                )}

                <Link to="/presencas" className="quick-actions-item">
                  <span className="quick-actions-icon"><ClipboardCheck size={24} aria-hidden="true" /></span>
                  <span className="quick-actions-copy">
                    <strong>Conferir presença</strong>
                    <span>Consulte as presenças registradas nas celebrações.</span>
                  </span>
                  <ArrowUpRight size={22} aria-hidden="true" />
                </Link>
              </nav>
            </div>
          </div>
          <Dialog.Close className="quick-actions-toggle quick-actions-toggle-close" aria-label="Fechar ações rápidas">
            <Plus size={28} aria-hidden="true" />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function QuickActions() {
  const { auth, loadingAuth, authError } = useAuthContext();
  const location = useLocation();
  const appPaths = ['/inicio', '/catequizandos', '/presencas', '/missas', '/etapas-e-catequistas', '/configuracoes', '/offline'];
  const isAppPage = appPaths.some(path => location.pathname === path || location.pathname.startsWith(path + '/'));

  if (!auth || loadingAuth || authError || !isAppPage) return null;

  const canRegisterMass = auth.roles.some(role =>
    ['ROLE_COORDINATOR', 'ROLE_ADMIN', 'ROLE_PRIEST'].includes(role)
  );

  return <QuickActionsDrawer key={location.key} canRegisterMass={canRegisterMass} />;
}
