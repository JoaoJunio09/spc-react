import { BookOpenText, Church, UsersRound } from 'lucide-react';

export type LoginProfile = 'Catechist' | 'Coordinator' | 'Admin';

const profiles: {
  id: LoginProfile;
  title: string;
  description: string;
  icon: typeof BookOpenText;
}[] = [
  { id: 'Catechist', title: 'Catequista', description: 'Registro de presenças', icon: BookOpenText },
  { id: 'Coordinator', title: 'Coordenação', description: 'Gestão de turmas e catequistas', icon: UsersRound },
  { id: 'Admin', title: 'Pároco', description: 'Acompanhamento da catequese', icon: Church },
];

function LoginSelector({ onSelectLogin }: { onSelectLogin: (profile: LoginProfile) => void }) {
  return (
    <ul className="grid gap-3" role="list">
      {profiles.map(({ id, title, description, icon: Icon }) => (
        <li key={id}>
          <button
            type="button"
            onClick={() => onSelectLogin(id)}
            className="group flex min-h-21 w-full cursor-pointer items-center gap-4 rounded-xl border border-[#fde68a] bg-white px-4 py-3 text-left transition-colors hover:border-[#f59e0b] hover:bg-[#fffbeb] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#92400e] sm:px-5"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#fef3c7] text-[#b45309] group-hover:bg-[#fde68a]">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block text-lg font-bold text-[#92400e]">{title}</strong>
              <span className="block text-sm leading-snug text-[#64748b] sm:text-base">{description}</span>
            </span>
            <span className="h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[#d97706] group-hover:border-[#b45309] group-hover:bg-[#b45309]" aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  );
}

export default LoginSelector;
