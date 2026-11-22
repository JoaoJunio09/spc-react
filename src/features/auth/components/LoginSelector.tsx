import { BookOpenText, Church, UsersRound } from 'lucide-react';

export type LoginProfile = 'Catechist' | 'Coordinator' | 'Admin';

const profiles: {
	id: LoginProfile;
	title: string;
	description: string;
	icon: typeof BookOpenText;
}[] = [
	{
		id: 'Catechist',
		title: 'Catequista',
		description: 'Registro de presenças',
		icon: BookOpenText,
	},
	{
		id: 'Coordinator',
		title: 'Coordenação',
		description: 'Gestão de turmas e catequistas',
		icon: UsersRound,
	},
	{
		id: 'Admin',
		title: 'Pároco',
		description: 'Acompanhamento da catequese',
		icon: Church,
	},
];

function LoginSelector({ onSelectLogin }: { onSelectLogin: (profile: LoginProfile) => void }) {
	return (
		<ul className="divide-y divide-stone-200 rounded-xl border border-stone-300" role="list">
			{profiles.map(({ id, title, description, icon: Icon }) => (
				<li key={id}>
					<button
						type="button"
						onClick={() => onSelectLogin(id)}
						className="group relative flex min-h-20 w-full cursor-pointer items-center gap-3.5 rounded-lg p-3.5 text-left transition-colors outline-amber-800 hover:bg-amber-50 focus-visible:z-10 focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-5"
					>
						<span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-stone-100 text-amber-900 group-hover:bg-amber-100">
							<Icon className="h-5 w-5" aria-hidden="true" />
						</span>
						<span className="min-w-0">
							<strong className="block text-lg font-extrabold text-slate-900">{title}</strong>
							<span className="mt-0.5 block text-base leading-snug text-slate-600">{description}</span>
						</span>
					</button>
				</li>
			))}
		</ul>
	);
}

export default LoginSelector;
