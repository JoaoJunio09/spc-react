import {
  ChevronDown
} from 'lucide-react';
import { useEffect } from 'react';
import FeedbackMessage from '../../../components/feedback/FeedbackMessage';
import type { LiturgicalCalendarResponse } from '../../../data/liturgicalCalendar/LiturgicalCalendarResponse';
import useLiturgicalCalendar from '../hooks/useLiturgicalCalender';
import usePresences from '../hooks/usePresences';
import Masses from './Masses';
import Catechumens from './Catechumens';
import TopProgressBar from '../../../components/feedback/TopProgressBar';
import EmptyState from './EmptyState';

function Presences() {
	const { liturgicalCalendars, error: errorLiturgicalCalendar } = useLiturgicalCalendar();
	const {
    masses,
    presences,
    loadingPresences,
    errorPresences,
    filterMasses,
    filterByFullName,
    filterByMass,
    titleLiturgicalCalendar,
    checkCatechumensPresentByMass,
    previous,
    checkCatechumens
  } = usePresences();

	useEffect(() => {
    if (titleLiturgicalCalendar === '') {
      previous();
    }

    if (checkCatechumensPresentByMass) {
      checkCatechumens();
    }

	}, [titleLiturgicalCalendar, checkCatechumensPresentByMass]);

	function handleFilterMasses(e: React.ChangeEvent<HTMLSelectElement>) {
		filterMasses(e.target.value);
	}

  

  return (
    <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-hidden">
      {loadingPresences && (
        <TopProgressBar />
      )}
      {errorLiturgicalCalendar && (
        <FeedbackMessage variant="error" role="alert" title="Erro ao carregar"
          message="Não foi possível carregar as missas do calendário litúrgico." />
      )}
      {errorPresences && (
        <FeedbackMessage variant="error" role="alert" title="Erro ao carregar"
          message="Não foi possível carregar as presenças." />
      )}

      <section className="mt-10 mb-10">
        <div className="md:flex md:items-center md:justify-between">
          <div className="page-heading max-w-xl flex flex-col items-center md:items-start">
            <h1 className="mb-2 text-2xl md:mb-0 sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              Histórico de Presenças
            </h1>
            <p className="mt-1.5 max-md:text-center text-sm sm:text-base text-slate-500 font-medium">
              Selecione um período litúrgico para gerenciar e visualizar as presenças realizadas.
            </p>
          </div>
        </div>
      </section>

      <section className="mb-10 rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-[0_4px_6px_-1px_rgb(0_0_0/0.1),0_2px_4px_-2px_rgb(0_0_0/0.1)]">
        <div className="flex flex-col gap-2">
          <label
            htmlFor="liturgicalCalendar"
            className="text-[0.9rem] font-bold uppercase tracking-wide text-[var(--text-main)]"
          >
            Calendário Litúrgico
          </label>

          <div className="relative flex items-center">
            <select
              className="w-full appearance-none rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-[18px] py-[14px] text-[.8rem] font-semibold text-[var(--text-main)] transition-all duration-200 cursor-pointer focus:border-[var(--primary)] focus:bg-white focus:outline-none focus:shadow-[0_0_0_4px_rgba(245,158,11,0.15)]"
              id="liturgicalCalendar"
              name="liturgicalCalendar"
              value={titleLiturgicalCalendar}
							onChange={handleFilterMasses}
						>
							<option value='' disabled>Selecione uma Missa</option>
							{liturgicalCalendars.map((liturgicalCalendar: LiturgicalCalendarResponse) => (
								<option key={liturgicalCalendar.id} value={liturgicalCalendar.title}>{liturgicalCalendar.title}</option>
							))}
            </select>

            <ChevronDown className="pointer-events-none absolute right-[18px] size-5 text-[var(--text-muted)]" />
          </div>
        </div>
      </section>
			
      {masses.length > 0
        ? <Masses
            masses={masses}
            onFilter={filterByMass}
          />
        : !loadingPresences && <EmptyState
            title="Nenhuma missa encontrada"
            message="Não há missas cadastradas para o período litúrgico selecionado."
          />
      }

      {masses.length > 0 
        ? 
          <Catechumens
            presences={presences}
            onFilter={filterByFullName}
            isLoading={loadingPresences}
          />
        :
          null
      }
      
    </main>
  );
}

export default Presences;
