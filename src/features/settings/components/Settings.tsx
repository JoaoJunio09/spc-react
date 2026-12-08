import {
  Bell,
  Check,
  CircleUserRound,
  Eye,
  LockKeyhole,
  Minus,
  Plus,
  Save,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { useState } from 'react';
import { useAuthContext } from '../../../context/authContextValue';
import './settings.css';

type TextSize = 'comfortable' | 'large' | 'extra-large';

type DisplayPreferences = {
  textSize: TextSize;
  highContrast: boolean;
  notificationsEnabled: boolean;
};

const STORAGE_KEY = 'spc-display-preferences';

const DEFAULT_PREFERENCES: DisplayPreferences = {
  textSize: 'comfortable',
  highContrast: false,
  notificationsEnabled: true,
};

const TEXT_SIZE_OPTIONS: { value: TextSize; label: string; sample: string }[] = [
  { value: 'comfortable', label: 'Confortável', sample: 'A' },
  { value: 'large', label: 'Grande', sample: 'A+' },
  { value: 'extra-large', label: 'Muito grande', sample: 'A++' },
];

function loadPreferences(): DisplayPreferences {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return DEFAULT_PREFERENCES;

  try {
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) } as DisplayPreferences;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function getRoleLabel(roles: string[]): string {
  if (roles.includes('ROLE_PRIEST')) return 'Pároco';
  if (roles.includes('ROLE_ADMIN')) return 'Administrador';
  if (roles.includes('ROLE_COORDINATOR')) return 'Coordenação';
  return 'Catequista';
}

function getCommunityLabel(community: string | undefined): string {
  if (community === 'SAO_SEBASTIAO') return 'Paróquia São Sebastião';
  if (community === 'DIVINO_ESPIRITO_SANTO') return 'Comunidade Divino Espírito Santo';
  return 'Acesso geral da paróquia';
}

function Settings() {
  const { auth } = useAuthContext();
  const [preferences, setPreferences] = useState<DisplayPreferences>(loadPreferences);
  const [saved, setSaved] = useState(false);

  if (!auth) return null;

  function updatePreference<Key extends keyof DisplayPreferences>(
    key: Key,
    value: DisplayPreferences[Key]
  ) {
    setPreferences((current) => ({ ...current, [key]: value }));
    setSaved(false);
  }

  function handleSave() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    setSaved(true);
  }

  const textSizeClass = `settings-screen--${preferences.textSize}`;
  const contrastClass = preferences.highContrast ? 'settings-screen--high-contrast' : '';

  return (
    <main className={`settings-screen ${textSizeClass} ${contrastClass}`}>
      <section className="settings-hero">
        <div className="settings-shell settings-hero__content">
          <div>
            <span className="settings-eyebrow">Minha conta</span>
            <h1>Configurações</h1>
            <p>Ajuste o sistema para ficar mais confortável e fácil de usar.</p>
          </div>
          <div className="settings-identity" aria-label="Usuário conectado">
            <span className="settings-identity__avatar" aria-hidden="true">
              <CircleUserRound />
            </span>
            <span>
              <small>Usuário conectado</small>
              <strong>{auth.fullName}</strong>
            </span>
          </div>
        </div>
      </section>

      <div className="settings-shell settings-layout">
        <aside className="settings-summary" aria-label="Resumo da conta">
          <div className="settings-summary__title">
            <ShieldCheck aria-hidden="true" />
            <span>Conta protegida</span>
          </div>
          <dl>
            <div>
              <dt>Perfil</dt>
              <dd>{getRoleLabel(auth.roles)}</dd>
            </div>
            <div>
              <dt>Unidade</dt>
              <dd>{getCommunityLabel(auth.communityOrParish)}</dd>
            </div>
            <div>
              <dt>Usuário</dt>
              <dd>{auth.username}</dd>
            </div>
          </dl>
          <p>Se alguma informação estiver incorreta, procure a coordenação da catequese.</p>
        </aside>

        <div className="settings-content">
          <section className="settings-card" aria-labelledby="visual-title">
            <div className="settings-card__heading">
              <span className="settings-card__icon"><Eye aria-hidden="true" /></span>
              <div>
                <h2 id="visual-title">Leitura e visualização</h2>
                <p>Escolha o tamanho de texto mais confortável para você.</p>
              </div>
            </div>

            <fieldset className="settings-fieldset">
              <legend>Tamanho do texto</legend>
              <div className="settings-size-options">
                {TEXT_SIZE_OPTIONS.map((option) => {
                  const selected = preferences.textSize === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => updatePreference('textSize', option.value)}
                      className={selected ? 'is-selected' : ''}
                    >
                      <span className="settings-size-options__sample">{option.sample}</span>
                      <span>{option.label}</span>
                      {selected && <Check className="settings-size-options__check" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <SettingToggle
              icon={<SlidersHorizontal aria-hidden="true" />}
              title="Alto contraste"
              description="Deixa textos e bordas mais fortes para facilitar a leitura."
              checked={preferences.highContrast}
              onChange={(checked) => updatePreference('highContrast', checked)}
            />
          </section>

          <section className="settings-card" aria-labelledby="notices-title">
            <div className="settings-card__heading">
              <span className="settings-card__icon settings-card__icon--blue"><Bell aria-hidden="true" /></span>
              <div>
                <h2 id="notices-title">Avisos do sistema</h2>
                <p>Controle os lembretes apresentados dentro do SPC.</p>
              </div>
            </div>

            <SettingToggle
              icon={<Bell aria-hidden="true" />}
              title="Receber notificações"
              description="Mostra avisos importantes sobre encontros e registros."
              checked={preferences.notificationsEnabled}
              onChange={(checked) => updatePreference('notificationsEnabled', checked)}
            />
          </section>

          <section className="settings-card settings-card--security" aria-labelledby="security-title">
            <div className="settings-card__heading">
              <span className="settings-card__icon settings-card__icon--green"><LockKeyhole aria-hidden="true" /></span>
              <div>
                <h2 id="security-title">Segurança</h2>
                <p>Sua sessão está protegida. Nunca compartilhe seus dados de acesso.</p>
              </div>
            </div>
            <div className="settings-security-note">
              <ShieldCheck aria-hidden="true" />
              <span><strong>Acesso seguro</strong>Use sempre o botão “Sair” ao terminar.</span>
            </div>
          </section>

          <div className="settings-actions">
            <div className="settings-preview-controls" aria-label="Atalhos para tamanho do texto">
              <button
                type="button"
                aria-label="Diminuir tamanho do texto"
                onClick={() => updatePreference('textSize', 'comfortable')}
              >
                <Minus aria-hidden="true" />
              </button>
              <span>Texto</span>
              <button
                type="button"
                aria-label="Aumentar tamanho do texto"
                onClick={() => updatePreference('textSize', 'extra-large')}
              >
                <Plus aria-hidden="true" />
              </button>
            </div>

            <button type="button" className="settings-save" onClick={handleSave}>
              <Save aria-hidden="true" />
              Salvar preferências
            </button>
          </div>

          <p className="settings-save-status" aria-live="polite">
            {saved ? 'Preferências salvas com sucesso.' : 'As alterações serão mantidas após você salvar.'}
          </p>
        </div>
      </div>
    </main>
  );
}

type SettingToggleProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
  checked: boolean;
  onChange(checked: boolean): void;
};

function SettingToggle({ icon, title, description, checked, onChange }: SettingToggleProps) {
  return (
    <label className="settings-toggle-row">
      <span className="settings-toggle-row__icon">{icon}</span>
      <span className="settings-toggle-row__copy">
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span className="settings-switch" aria-hidden="true"><span /></span>
    </label>
  );
}

export default Settings;
