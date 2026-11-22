import { useEffect, useRef, useState } from 'react';
import chapelPhoto from '../../../assets/acesso-spc-capela.jpg';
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
		<div className="flex min-h-svh flex-col bg-white text-slate-900 [color-scheme:light]">
			<header className="border-b border-stone-200">
				<div className="mx-auto flex max-w-7xl items-center gap-3.5 px-5 py-4 sm:px-10 lg:px-12">
					<img src={parishCrest} alt="" className="h-11 w-10 shrink-0 object-contain" />
					<div className="min-w-0">
						<p className="text-xl leading-tight font-extrabold tracking-tight">SPC</p>
						<p className="mt-0.5 text-sm leading-snug font-medium text-slate-600">
							Sistema de Presença da Catequese
						</p>
					</div>
				</div>
			</header>

			<main className="mx-auto grid w-full max-w-7xl grow px-5 py-8 sm:px-10 sm:py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-16 lg:px-12 lg:py-10">
				<section className="mx-auto w-full max-w-lg lg:mx-0" aria-labelledby="access-title">
					<div className="mb-6 sm:mb-8">
						<div className="mb-5 h-1 w-11 bg-amber-600" aria-hidden="true" />
						<h1
							ref={accessHeadingRef}
							id="access-title"
							tabIndex={-1}
							className="text-3xl leading-tight font-extrabold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-800 sm:text-4xl lg:text-5xl"
						>
							{profile ? accessTitles[profile] : 'Entrar no SPC'}
						</h1>
						{profile === null && (
							<p className="mt-2.5 text-base leading-relaxed text-slate-600">
								Escolha seu perfil para continuar.
							</p>
						)}
					</div>

					{profile === null ? (
						<LoginSelector onSelectLogin={changeProfile} />
					) : (
						<>
							{profile === 'Catechist' ? <LoginCatechist /> : <LoginCoordinatorOrAdmin />}
							<button
								type="button"
								onClick={() => changeProfile(null)}
								className="mt-4 inline-flex min-h-12 cursor-pointer items-center rounded-md px-1.5 text-base font-bold text-amber-900 underline decoration-amber-500 underline-offset-4 hover:bg-amber-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800"
							>
								Trocar de perfil
							</button>
						</>
					)}
				</section>

				<div className="relative hidden min-h-[35rem] self-stretch overflow-hidden rounded-2xl bg-stone-100 lg:block" aria-hidden="true">
					<img src={chapelPhoto} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[center_46%]" />
				</div>
			</main>
		</div>
	);
}

export default Login;
