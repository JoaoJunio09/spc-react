import { ArrowUpRight, BookOpenText, Church, UsersRound } from 'lucide-react';
import type { onLoginSelectorProps, SelectorType } from './Login';

const profiles: { id: Exclude<SelectorType, null>; title: string; description: string; icon: typeof BookOpenText }[] = [
  { id: 'Catechist', title: 'Catequista', description: 'Registre as presenças e acompanhe sua turma.', icon: BookOpenText },
  { id: 'Coordinator', title: 'Coordenação', description: 'Organize turmas, catequistas e calendário.', icon: UsersRound },
  { id: 'Admin', title: 'Pároco', description: 'Acompanhe a catequese da paróquia.', icon: Church },
];

function LoginSelector({ onSelectLogin }: onLoginSelectorProps) {
  return (
    <div className="spc-new-home__profiles">
      {profiles.map(({ id, title, description, icon: Icon }, index) => (
        <button key={id} type="button" onClick={() => onSelectLogin(id)} className="spc-new-home__profile">
          <span className="spc-new-home__profile-top"><span className="spc-new-home__profile-number">0{index + 1}</span><ArrowUpRight size={19} /></span>
          <span className="spc-new-home__profile-icon"><Icon size={27} strokeWidth={1.7} /></span>
          <strong>{title}</strong>
          <span className="spc-new-home__profile-description">{description}</span>
        </button>
      ))}
    </div>
  );
}

export default LoginSelector;
