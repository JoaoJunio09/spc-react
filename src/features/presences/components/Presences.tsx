import { useEffect } from 'react';
import FeedbackMessage from '../../../components/feedback/FeedbackMessage';
import TopProgressBar from '../../../components/feedback/TopProgressBar';
import { LITURGICAL_YEARS, type LiturgicalYear } from '../../../data/liturgicalCalendar/liturgicalYear';
import useLiturgicalCalendar from '../hooks/useLiturgicalCalender';
import usePresences from '../hooks/usePresences';
import Catechumens from './Catechumens';
import EmptyState from './EmptyState';
import Masses from './Masses';

function Presences() {
  const { liturgicalCalendars, error: errorLiturgicalCalendar } = useLiturgicalCalendar();
  const {
    masses, presences, loadingMasses, errorMasses, loadingPresences, errorPresences,
    filterByFullName, filterByMass, selectedYear, liturgicalCalendarId, selectYear, selectCalendar,
  } = usePresences();

  useEffect(() => {
    const handoff = sessionStorage.getItem('@check_catechumens_present');
    if (!handoff) return;
    const calendar = liturgicalCalendars.find(item => item.id === Number(handoff));
    if (!calendar) return;
    selectYear(calendar.yearLiturgicalCalendar);
    selectCalendar(calendar.id);
    sessionStorage.removeItem('@check_catechumens_present');
  }, [liturgicalCalendars]);

  const selectClass = 'w-full rounded-xl border-2 border-[#E2E8F0] bg-[#F8FAFC] px-[18px] py-[14px] text-sm font-semibold text-[var(--text-main)] focus:border-[var(--primary)] focus:bg-white focus:outline-none';

  return (
    <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-hidden">
      {loadingPresences && <TopProgressBar />}
      {errorLiturgicalCalendar && <FeedbackMessage variant="error" role="alert" title="Erro ao carregar" message="Não foi possível carregar o calendário litúrgico." />}
      {errorMasses && <FeedbackMessage variant="error" role="alert" title="Erro ao carregar" message="Não foi possível carregar as missas selecionadas." />}
      {errorPresences && <FeedbackMessage variant="error" role="alert" title="Erro ao carregar" message="Não foi possível carregar as presenças." />}

      <section className="mt-10 mb-10">
        <div className="page-heading max-w-xl">
          <h1 className="mb-2 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Histórico de Presenças</h1>
          <p className="text-sm sm:text-base text-slate-500 font-medium">Selecione o ano litúrgico e a celebração para consultar as presenças.</p>
        </div>
      </section>

      <section className="mb-10 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="liturgicalYear" className="text-sm font-bold uppercase tracking-wide">Ano litúrgico</label>
            <select id="liturgicalYear" className={selectClass} value={selectedYear}
              onChange={event => selectYear(event.target.value as LiturgicalYear)}>
              {LITURGICAL_YEARS.map(year => <option key={year} value={year}>Ano {year}</option>)}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="liturgicalCalendar" className="text-sm font-bold uppercase tracking-wide">Missa do calendário litúrgico</label>
            <select id="liturgicalCalendar" className={selectClass} value={liturgicalCalendarId ?? ''}
              onChange={event => selectCalendar(event.target.value ? Number(event.target.value) : null)}>
              <option value="">Selecione uma missa</option>
              {liturgicalCalendars.filter(calendar => calendar.yearLiturgicalCalendar === selectedYear).map(calendar => (
                <option key={calendar.id} value={calendar.id}>
                  {calendar.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {liturgicalCalendarId === null ? (
        <EmptyState title="Selecione uma missa" message="Escolha o ano litúrgico e a missa para visualizar o histórico." />
      ) : masses.length > 0 ? (
        <>
          <Masses masses={masses} onFilter={filterByMass} />
          <Catechumens presences={presences} onFilter={filterByFullName} isLoading={loadingPresences} />
        </>
      ) : !loadingMasses && !errorMasses && (
        <EmptyState title="Nenhuma missa encontrada" message="Não há missas cadastradas para a celebração selecionada." />
      )}
    </main>
  );
}

export default Presences;
