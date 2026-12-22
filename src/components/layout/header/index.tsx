import { Bell, BellRing, LogOut, Menu, UserRound } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import logoImg from '../../../assets/brasao_paroquia.png';
import { useAuthContext } from '../../../context/authContextValue';
import type { CommunityOrParish } from '../../../enums/CommunityOrParish';
import NotificationDrawer from '../../../features/notifications/components/NotificationDrawer';
import useNotifications from '../../../features/notifications/hooks/useNotifications';
import Nav, { DesktopNav } from '../nav';
import { notifyFeedback } from '../../feedback/FeedbackMessage/notifyFeedback';
import axios from 'axios';
import ConfirmDialog from '../../feedback/ConfirmDialog/ConfirmDialog';

// ─── Types ────────────────────────────────────────────────────────────────────

type HeaderProps = {
  active: string;
};

// ─── Community label helpers ──────────────────────────────────────────────────

function CommunityLabel({ communityOrParish }: { communityOrParish: CommunityOrParish | null }) {
  if (communityOrParish === 'SAO_SEBASTIAO') {
    return (
      <p className="text-xs text-slate-500 leading-tight hidden sm:block">
        Paróquia <strong className="font-semibold text-slate-600">São Sebastião</strong>
      </p>
    );
  }
  if (communityOrParish === 'DIVINO_ESPIRITO_SANTO') {
    return (
      <p className="text-xs text-slate-500 leading-tight hidden sm:block">
        Capela <strong className="font-semibold text-slate-600">Divino Espírito Santo</strong>
      </p>
    );
  }
  return (
    <p className="text-xs text-slate-500 leading-tight hidden sm:block">
      Coordenação <strong className="font-semibold text-slate-600">São Sebastião</strong>
    </p>
  );
}

// ─── Header ───────────────────────────────────────────────────────────────────

function Header({ active }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { notifications, unreadCount, markAsRead, markAllAsRead } = useNotifications();
  const { auth, logout } = useAuthContext();
  const navigate = useNavigate();
  const communityOrParish = auth?.communityOrParish ?? null;

  function activateTheMenu(menuKey: string): string {
    return active === menuKey ? 'active' : '';
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
    }
    catch(err) {
      if (axios.isCancel(err)) return;

      notifyFeedback({
        variant: 'error',
        title: 'Erro ao sair',
        message: 'Não foi possível confirmar a saída. Verifique sua conexão e tente novamente.'
      });
    }
    finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <>
      {/* ════════════════════════════════════════════
          HEADER
      ════════════════════════════════════════════ */}
      <header
        className="
          bg-white
          shadow-sm
          border-b-4 border-amber-400
          sticky top-0 z-30
        "
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">

          {/* ── Mobile layout (<lg) ── */}
          <div className="flex items-center justify-between h-16 lg:hidden">

            {/* Hamburger */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Abrir menu de navegação"
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              className="
                p-2 rounded-xl
                text-slate-600 hover:bg-amber-50 hover:text-amber-800
                transition-colors duration-150
                focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500
              "
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Brasão centralizado */}
            <img
              src={logoImg}
              alt="Brasão da paróquia"
              className="h-10 w-auto"
            />

            <NotificationButton
              unreadCount={unreadCount}
              onClick={() => setIsNotificationDrawerOpen(true)}
              compact
            />
          </div>

          {/* ── Desktop layout (lg+) ── */}
          <div className="hidden lg:flex items-center justify-between gap-6 py-3">

            {/* Left: logo + title */}
            <div className="flex items-center gap-3 shrink-0">
              <img
                src={logoImg}
                alt="Brasão da paróquia"
                className="w-11 h-auto"
              />
              <div>
                <h1 className="text-xl font-extrabold text-amber-800 leading-tight tracking-tight">
                  SPC
                </h1>
                <CommunityLabel communityOrParish={communityOrParish} />
              </div>
            </div>

            {/* Center: desktop nav */}
            {auth && (
              <DesktopNav
                activateTheMenu={activateTheMenu}
                roles={auth.roles}
              />
            )}

            <HeaderActions
              unreadCount={unreadCount}
              onNotificationsClick={() => setIsNotificationDrawerOpen(true)}
              onSettingsClick={() => navigate('/configuracoes')}
              onLogout={() => setIsLogoutDialogOpen(true)}
              settingsActive={active === 'settings'}
            />
          </div>
        </div>
      </header>

      {/* ── Mobile Drawer Nav ── */}
      {auth && (
        <Nav
          isOpen={isMobileMenuOpen}
          activateTheMenu={activateTheMenu}
          roles={auth.roles}
          communityOrParish={communityOrParish}
          userName={auth.fullName ?? ''}
          onLogout={() => {
            setIsMobileMenuOpen(false);
            setIsLogoutDialogOpen(true);
          }}
          onClose={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* ── Notification Drawer ── */}
      <NotificationDrawer
        isOpen={isNotificationDrawerOpen}
        onClose={() => setIsNotificationDrawerOpen(false)}
        notifications={notifications}
        unreadCount={unreadCount}
        markAsRead={markAsRead}
        markAllAsRead={markAllAsRead}
      />
      <ConfirmDialog
        open={isLogoutDialogOpen}
        onOpenChange={setIsLogoutDialogOpen}
        title="Sair do sistema"
        description="Tem certeza que deseja sair da sua conta?"
        confirmText="Sim, sair"
        cancelText="Cancelar"
        variant="danger"
        loading={isLoggingOut}
        closeOnConfirm={false}
        onConfirm={handleLogout}
      />
    </>
  );
}

type HeaderActionsProps = {
  unreadCount: number;
  onNotificationsClick(): void;
  onSettingsClick(): void;
  onLogout(): void;
  settingsActive: boolean;
};

function HeaderActions({
  unreadCount,
  onNotificationsClick,
  onSettingsClick,
  onLogout,
  settingsActive,
}: HeaderActionsProps) {
  return (
    <div className="flex items-center gap-1.5 sm:gap-2" aria-label="Ações da conta">
      <NotificationButton unreadCount={unreadCount} onClick={onNotificationsClick} />

      <button
        type="button"
        onClick={onSettingsClick}
        aria-label="Abrir configurações"
        aria-current={settingsActive ? 'page' : undefined}
        title="Configurações"
        className={`w-11 h-11 rounded-xl shrink-0 flex items-center justify-center border transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
          settingsActive
            ? 'bg-amber-100 border-amber-300 text-amber-800'
            : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-amber-50 hover:border-amber-200 hover:text-amber-800'
        }`}
      >
        <UserRound className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={onLogout}
        aria-label="Sair do sistema"
        title="Sair do sistema"
        className="h-11 px-3 rounded-xl shrink-0 flex items-center justify-center gap-2 border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 hover:border-red-300 transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
      >
        <LogOut className="w-5 h-5" />
        <span className="hidden xl:inline text-sm font-bold">Sair</span>
      </button>
    </div>
  );
}

// ─── Notification button ──────────────────────────────────────────────────────

type NotificationButtonProps = {
  unreadCount: number;
  onClick(): void;
  compact?: boolean;
};

function NotificationButton({ unreadCount, onClick, compact = false }: NotificationButtonProps) {
  return (
    <button
      onClick={onClick}
      aria-label={
        unreadCount > 0
          ? `Abrir notificações — ${unreadCount} não lida${unreadCount > 1 ? 's' : ''}`
          : 'Abrir notificações'
      }
      className={`
        relative rounded-xl shrink-0 flex items-center justify-center
        ${compact ? 'w-10 h-10' : 'w-11 h-11'}
        bg-slate-100 hover:bg-slate-200
        text-slate-600 hover:text-slate-800
        border border-slate-200
        transition-all duration-150
        focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500
        cursor-pointer
      `}
    >
      {unreadCount > 0 ? (
        <>
          <BellRing className="w-5 h-5 text-amber-600 animate-pulse" />
          <span
            aria-hidden="true"
            className="
              absolute -top-1 -right-1
              bg-rose-500 text-white
              text-[10px] font-extrabold
              px-1 py-px rounded-full
              min-w-[18px] h-[18px]
              flex items-center justify-center
              border-2 border-white shadow-sm
            "
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        </>
      ) : (
        <Bell className="w-5 h-5 text-slate-500" />
      )}
    </button>
  );
}

export default Header;
