import { ArrowLeft, RotateCw, UserX } from 'lucide-react';
import { Link } from 'react-router-dom';

type CatechumenNotFoundProps = {
  title?: string;
  message?: string;
  onRetry: () => void;
  retrying?: boolean;
};

export default function CatechumenNotFound({
  title,
  message,
	onRetry,
	retrying = false
}: CatechumenNotFoundProps) {
  return (
    <section className="flex items-center justify-center py-16 sm:py-24">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 text-center">
        <div className="mx-auto mb-5 w-14 h-14 rounded-full bg-rose-50 ring-8 ring-rose-50/50 flex items-center justify-center">
          <UserX className="w-7 h-7 text-rose-500" />
        </div>

        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
          {title ?? 'Catequizando não encontrado'}
        </h2>
        <p className="mt-2 text-sm text-slate-500 font-medium leading-relaxed">
          {message ?? 'Não foi possível carregar os dados deste catequizando. Ele pode ter sido removido ou houve uma falha na conexão.'}
        </p>

        <div className="mt-6 flex flex-col-reverse sm:flex-row gap-3 justify-center">
          <Link
            to="/catequizandos"
            className="group inline-flex items-center justify-center gap-2 py-3 px-6 rounded-[12px]
              border-2 border-slate-200 text-slate-600 text-sm font-semibold
              transition-colors hover:border-slate-300 hover:text-slate-800"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            Voltar
          </Link>

          <button
            onClick={onRetry}
            disabled={retrying}
            className="cursor-pointer inline-flex items-center justify-center gap-2 py-3 px-6 rounded-[12px]
              border-2 border-orange-600 bg-orange-600 text-white text-sm font-semibold
              transition-all duration-300 ease-in-out
              hover:bg-transparent hover:text-orange-600
              disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <RotateCw className={`w-4 h-4 ${retrying ? 'animate-spin' : ''}`} />
            {retrying ? 'Carregando...' : 'Tentar novamente'}
          </button>
        </div>
      </div>
    </section>
  );
}