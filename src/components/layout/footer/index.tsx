import { ArrowUpRight } from 'lucide-react';
import brasaoParoquia from '../../../assets/brasao_paroquia.png';

type GlobalFooterProps = {
  systemVersion?: string;
};

export function GlobalFooter({ systemVersion = '1.1.0' }: GlobalFooterProps) {
  return (
    <footer className="mt-auto w-full overflow-hidden bg-[#0f172a] text-slate-300">
      <div className="h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-300" />
      <div className="mx-auto w-full max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-9 border-b border-white/10 pb-8 md:flex-row md:items-start">
          <div className="max-w-md">
            <div className="flex items-center gap-3">
              <img src={brasaoParoquia} alt="Brasão da paróquia" className="h-12 w-12 object-contain" />
              <span className="text-xl font-extrabold tracking-tight text-white">SPC</span>
              <span className="rounded-full border border-amber-400/25 px-2.5 py-1 text-[10px] font-bold tracking-wide text-amber-300">
                v{systemVersion}
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              Sistema de Presença da Catequese. Organização e cuidado com cada etapa da caminhada.
            </p>
          </div>

          <div className="flex flex-col gap-3 text-sm md:items-end">
            <span className="text-xs font-bold uppercase tracking-[.16em] text-amber-400">Desenvolvimento</span>
            <a
              href="https://github.com/JoaoJunio09"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-white transition-colors hover:text-amber-300 focus-visible:outline-amber-400"
            >
              João Junio <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <div className="flex items-center gap-4 text-slate-400">
              <a href="https://github.com/JoaoJunio09" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-amber-300 focus-visible:outline-amber-400">GitHub</a>
              <a href="https://www.linkedin.com/in/joaojuniodev/" target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-amber-300 focus-visible:outline-amber-400">LinkedIn</a>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <span>&copy; {new Date().getFullYear()} SPC. Todos os direitos reservados.</span>
          <span className="text-slate-400">Feito com dedicação à catequese</span>
        </div>
      </div>
    </footer>
  );
}

export default function Footer() {
  return <GlobalFooter />;
}
