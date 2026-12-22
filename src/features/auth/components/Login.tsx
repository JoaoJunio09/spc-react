import { useEffect, useRef, useState } from 'react';
import parishCrest from '../../../assets/brasao_paroquia.png';
import LoginCatechist from './LoginCatechist';
import LoginCoordinatorOrAdmin from './LoginCoordinatorOrAdmin';
import LoginSelector, { type LoginProfile } from './LoginSelector';

const accessTitles: Record<LoginProfile, string> = {
  Catechist: 'Acesso do catequista',
  Coordinator: 'Acesso da coordenação',
  Admin: 'Acesso do pároco',
};

function Login() {
  const [profile, setProfile] = useState<LoginProfile | null>(null);
  const accessHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusOnChange = useRef(false);

  useEffect(() => {
    if (!focusOnChange.current) return;
    accessHeadingRef.current?.focus();
    focusOnChange.current = false;
  }, [profile]);

  function changeProfile(nextProfile: LoginProfile | null) {
    focusOnChange.current = true;
    setProfile(nextProfile);
  }

  return (
    <div className="h-svh overflow-y-auto [scrollbar-gutter:stable] bg-[#fffbeb] text-[#1e293b] [color-scheme:light]">
      <div className="h-2 bg-[#92400e]" aria-hidden="true" />
      <main className="mx-auto flex min-h-[calc(100svh-0.5rem)] w-full max-w-5xl flex-col justify-center px-4 py-6 sm:px-8 sm:py-8">
        <div className="overflow-hidden rounded-2xl border border-[#fde68a] bg-white shadow-[0_18px_55px_-35px_#92400e80] lg:min-h-[640px]">
          <header className="flex items-center gap-4 border-b border-[#fef3c7] px-6 py-5 sm:px-10 sm:py-7">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#fffbeb]">
              <img src={parishCrest} alt="" className="h-11 w-11 object-contain" />
            </span>
            <div>
              <p className="text-xl font-black tracking-[0.08em] text-[#92400e]">SPC</p>
              <p className="text-sm font-medium leading-snug text-[#64748b] sm:text-base">Sistema de Presença da Catequese</p>
            </div>
          </header>

          <div className="grid items-stretch lg:min-h-[535px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <div className="flex flex-col items-center justify-center border-b border-[#fef3c7] bg-[#fffbeb] px-5 py-5 text-center sm:px-10 sm:py-9 lg:border-r lg:border-b-0 lg:px-12 lg:py-16">
              <div className="mb-3 h-1 w-12 rounded-full bg-[#f59e0b] lg:mb-7" aria-hidden="true" />
              <p className="mb-3 text-sm font-bold tracking-[0.14em] text-[#92400e] uppercase">Área de acesso</p>
              <h1 className="max-w-md text-2xl leading-[1.12] font-bold tracking-tight text-[#92400e] sm:text-4xl lg:text-5xl">
                Um espaço para cuidar da catequese.
              </h1>
              <p className="mt-3 max-w-sm text-base leading-relaxed text-[#475569] lg:mt-6 lg:text-lg">
                Selecione seu perfil e entre no sistema.
              </p>
            </div>

            <section className="min-w-0 px-5 py-6 sm:px-10 sm:py-12 lg:px-12 lg:py-16" aria-labelledby="access-title">
              <div className="mx-auto max-w-lg">
                <h2
                  ref={accessHeadingRef}
                  id="access-title"
                  tabIndex={-1}
                  className="text-center text-2xl leading-tight font-bold tracking-tight text-[#92400e] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#92400e] sm:text-3xl"
                >
                  {profile ? accessTitles[profile] : 'Como deseja entrar?'}
                </h2>
                <div className="mt-6">
                  {profile === null ? (
                    <LoginSelector onSelectLogin={changeProfile} />
                  ) : (
                    <>
                      {profile === 'Catechist' ? <LoginCatechist /> : <LoginCoordinatorOrAdmin />}
                      <button
                        type="button"
                        onClick={() => changeProfile(null)}
                        className="mt-6 inline-flex min-h-11 cursor-pointer items-center text-base font-bold text-[#b45309] underline decoration-[#f59e0b] underline-offset-4 hover:text-[#92400e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#92400e]"
                      >
                        Trocar de perfil
                      </button>
                    </>
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Login;
