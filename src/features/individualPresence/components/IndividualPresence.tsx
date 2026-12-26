import {
  AlertTriangle,
  ArrowLeft,
  ArrowDownUp
} from 'lucide-react';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import TopProgressBar from '../../../components/feedback/TopProgressBar';
import { LITURGICAL_YEARS, type LiturgicalYear } from '../../../data/liturgicalCalendar/liturgicalYear';
import useInvidualPresence from '../hooks/useInvidualPresence';
import CatechumenCard from './CatechumenCard';
import CatechumenNotFound from './CatechumenNotFound';
import IndividualPresenceSkeleton from './IndividualPresenceSkeleton';
import ReportTemplate from './ReportTemplate';
import TimeLine from './Timeline';

export interface AttendanceRecord {
  id: number;
  liturgicalTime: string;
  churchName: string;
  date: string;
  time: string;
  status: 'present' | 'absent';
  registeredBy?: string;
}

export interface CatechizedInfo {
  name: string;
  group: string;
  catechists: string[];
  attendanceRate: number;
  presences: number;
  absences: number;
  totalMasses: number;
}

export const studentInfo: CatechizedInfo = {
  name: "João Pedro Silva",
  group: "Crisma II",
  catechists: ["Maria Aparecida", "João Batista"],
  attendanceRate: 47, // 9 presenças de 19 missas = ~47%
  presences: 9,
  absences: 10,
  totalMasses: 19
};

type ApresentationProps = {
  onGenerateReport: () => void;
  isReportReady: boolean;
};

const Apresentation = ({ onGenerateReport, isReportReady }: ApresentationProps) => {
  let overrideDay: 'weekend' | 'weekday' | null = null;
  const currentDay = new Date().getDay();
  const isWeekend = overrideDay === 'weekend' 
    ? true 
    : overrideDay === 'weekday' 
      ? false 
      : [0, 6].includes(currentDay);

  return (
    <section className="mb-6">
      <div className='flex gap-3 justify-between items-center flex-wrap'>
        <div>
          <button className="bg-transparent border-none text-sm font-bold hover:text-slate-800 transition-colors cursor-pointer group mb-4">
            <Link className='flex items-center gap-2 text-slate-500' to='/catequizandos'>
              <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
              <span>Voltar</span>
            </Link>
          </button>
          
          <div className="text-left">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
              Histórico de Frequência
            </h1>
            <p className="mt-1 text-sm sm:text-base text-slate-500 font-medium">
              Acompanhe de perto as presenças e faltas do catequizando nos encontros paroquiais.
            </p>
          </div>
        </div>
        <div>
          <button
            onClick={onGenerateReport}
            disabled={!isReportReady}
            className="cursor-pointer py-3 px-10 rounded-[12px]
              border-2 border-orange-600
              bg-orange-600 text-white font-semibold
              transition-all duration-300 ease-in-out
              hover:bg-transparent hover:text-orange-600"
            >
            Gerar Relatório
          </button>
        </div>
      </div>

      {isWeekend && (
          <div className="mt-4 mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 flex gap-3 text-left shadow-sm animate-fade-in-alert">
            <div className="text-amber-600 flex-shrink-0 mt-0.5">
              <AlertTriangle className="w-5.5 h-5.5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-extrabold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                Atenção
              </h4>
              <p className="text-sm sm:text-[0.92rem] text-amber-800 leading-relaxed font-semibold">
                As informações de frequência podem sofrer alterações durante o final de semana, pois ainda existem missas em andamento ou aguardando registro na paróquia.
              </p>
            </div>
          </div>
        )}
    </section>
  )
}

type FiltersProps = {
  activeFilter: 'all' | 'presents' | 'absents';
  filter: (value: 'all' | 'presents' | 'absents') => void;
  selectedYear: LiturgicalYear;
  setSelectedYear: (year: LiturgicalYear) => void;
  descending: boolean;
  invertOrder: () => void;
};

const Filters = ({ activeFilter, filter, selectedYear, setSelectedYear, descending, invertOrder }: FiltersProps) => (
  <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm" aria-label="Filtros do histórico">
    <div className="flex flex-wrap items-end gap-4">
      <label className="flex min-w-36 flex-col gap-2 text-sm font-bold text-slate-700">
        Ano litúrgico
        <select value={selectedYear} onChange={event => setSelectedYear(event.target.value as LiturgicalYear)}
          className="min-h-11 rounded-xl border border-slate-300 bg-white px-3 font-semibold focus-visible:outline-2 focus-visible:outline-amber-600">
          {LITURGICAL_YEARS.map(year => <option key={year} value={year}>Ano {year}</option>)}
        </select>
      </label>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Participação">
        {([
          ['all', 'Todos'],
          ['presents', 'Presentes'],
          ['absents', 'Ausentes'],
        ] as const).map(([value, label]) => (
          <button key={value} type="button" aria-pressed={activeFilter === value}
            onClick={() => filter(value)}
            className={`min-h-11 rounded-xl border px-4 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-amber-600 ${activeFilter === value
              ? value === 'presents' ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : value === 'absents' ? 'border-rose-600 bg-rose-50 text-rose-800'
                : 'border-amber-600 bg-amber-50 text-amber-900'
              : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'}`}>
            {label}
          </button>
        ))}
      </div>
      <button type="button" onClick={invertOrder}
        aria-label={descending ? 'Ordenar das mais antigas para as mais recentes' : 'Ordenar das mais recentes para as mais antigas'}
        className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-bold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-amber-600">
        <ArrowDownUp size={17} aria-hidden="true" />
        {descending ? 'Mais recentes' : 'Mais antigas'}
      </button>
    </div>
  </section>
);

function IndividualPresence() {
  const {
    catechumen,
    onRetry,
    retrying,
    filter,
    activeFilter,
    selectedYear,
    setSelectedYear,
    descending,
    invertOrder,
    history,
    filteredHistory,
    error,
    loading
  } = useInvidualPresence();
  const presentCount = history.filter(record => record.status === 'present').length;
  const attendanceRate = history.length ? Math.round(presentCount * 100 / history.length) : 0;

  const reportRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: reportRef,
    documentTitle: catechumen
      ? `Frequencia_${catechumen.firstName}_${catechumen.lastName}`
      : 'Relatorio_Frequencia'
  });

  const isReportReady = !!catechumen && !loading;

  return (
    <div className={`bg-slate-50 text-slate-800 font-sans antialiased text-left ${loading || !catechumen ? '' : 'min-h-screen pb-16'}`}>
      	<main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${loading ? 'py-6' : !catechumen ? 'min-h-[calc(100svh-8rem)] flex flex-col justify-center py-6' : 'py-8'}`}>
        {loading ? (
          <>
            <TopProgressBar />
            <IndividualPresenceSkeleton />
          </>
        ) : !catechumen ? (
          <CatechumenNotFound
            message={error}
            onRetry={onRetry}
            retrying={retrying}
          />
        ) : (
          <section>
            <Apresentation onGenerateReport={handlePrint} isReportReady={isReportReady} />

            <CatechumenCard
              catechumen={catechumen}
              presences={presentCount}
              massesOccurred={history.length}
              attendanceRate={attendanceRate}
            />

            <Filters activeFilter={activeFilter} filter={filter} selectedYear={selectedYear}
              setSelectedYear={setSelectedYear} descending={descending} invertOrder={invertOrder} />

            <TimeLine filteredHistory={filteredHistory} activeFilter={activeFilter} />
          </section>
        )}

        <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
          {catechumen && <ReportTemplate ref={reportRef} catechumen={catechumen} history={history} />}
        </div>
      </main>
    </div>
  );
}

export default IndividualPresence;
