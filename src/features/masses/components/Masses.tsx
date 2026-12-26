import { CalendarDays, Clock3, MapPin, Plus, Search, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../../../components/feedback/ConfirmDialog/ConfirmDialog';
import FeedbackMessage from '../../../components/feedback/FeedbackMessage';
import ClientPagination from '../../../components/pagination/ClientPagination';
import { UtilsDate } from '../../../utils/UtilsDate';
import useMassList from '../hooks/useMassList';
import { formatLiturgicalCalendar, LITURGICAL_YEARS } from '../../../data/liturgicalCalendar/liturgicalYear';
import MassCardSkeleton from './MassCardSkeleton';
import '../styles/masses.css';

export default function Masses() {
  const {
    filteredMasses,
    initialLoading,
    search,
    setSearch,
    selectedYear,
    setSelectedYear,
    feedback,
    loading,
    openConfirmDelete,
    setOpenConfirmDelete,
    requestDelete,
    confirmDelete,
  } = useMassList();

  return (
    <main className="masses-page">
      <div className="masses-container">
        <header className="masses-heading">
          <div className="page-heading">
            <h1>Gerenciamento de Missas</h1>
            <p>Organize as celebrações que aparecem no calendário do sistema.</p>
          </div>
          <Link className="masses-create" to="/missas/criar">
            <Plus size={18} aria-hidden="true" /> Registrar missa
          </Link>
        </header>

        {feedback && (
          <FeedbackMessage
            variant={feedback.variant}
            role={feedback.variant === 'error' ? 'alert' : 'status'}
            title={feedback.title}
            message={feedback.message}
          />
        )}

        <section className="masses-list" aria-label="Listagem de missas">
          <div className="masses-year-filter" role="group" aria-label="Filtrar missas por ano litúrgico">
            {LITURGICAL_YEARS.map(year => (
              <button key={year} type="button" aria-pressed={selectedYear === year}
                className={selectedYear === year ? 'is-selected' : ''}
                onClick={() => setSelectedYear(year)}>
                Ano {year}
              </button>
            ))}
          </div>
          <ClientPagination resetKey={`${selectedYear}-${search}`} items={filteredMasses} pageSize={12} itemLabel="missas">
            {visibleMasses => (
              <>
								<div className="masses-toolbar">
									<div className="masses-search">
										<Search size={19} aria-hidden="true" />
										<input
											type="text"
											inputMode="numeric"
											aria-label="Pesquisar missa pelo ID"
											placeholder="Buscar pelo ID da missa"
											value={search}
											onChange={event => setSearch(event.target.value)}
										/>
										{search && (
											<button type="button" onClick={() => setSearch('')} aria-label="Limpar pesquisa">
												<X size={17} aria-hidden="true" />
											</button>
										)}
									</div>
								</div>

								{initialLoading ? (
                    <MassCardSkeleton />
                  ) : filteredMasses.length === 0 ? (
									<div className="masses-empty">
										<CalendarDays size={34} aria-hidden="true" />
										<h3>{search ? 'Nenhuma missa encontrada' : 'Nenhuma missa registrada'}</h3>
										<p>{search ? 'Confira o ID da missa e o ano litúrgico selecionado.' : 'Registre uma missa para começar a organizar a agenda.'}</p>
									</div>
								) : (
									<div className="missas-grid">
										{visibleMasses.map(mass => (
											<article className="missa-card" key={mass.id}>
												<div className="missa-date-tile" aria-hidden="true">
													<strong>{mass.dateTime.slice(8, 10)}</strong>
													<span>{new Intl.DateTimeFormat('pt-BR', { month: 'short' }).format(new Date(`${mass.dateTime.slice(0, 10)}T12:00:00`)).replace('.', '')}</span>
												</div>
												<div className="missa-info">
												<small>ID {mass.id}</small>
												<h3>{formatLiturgicalCalendar(mass.title, mass.massOfLiturgicalCalendar.yearLiturgicalCalendar)}</h3>
													<div className="missa-meta">
														<span><Clock3 size={15} aria-hidden="true" />{UtilsDate.formatDateTime(mass.dateTime)}</span>
														<span><MapPin size={15} aria-hidden="true" />{mass.location.replaceAll('_', ' ')}</span>
													</div>
												</div>
												<div className="missa-actions">
													<Link className="missa-edit" to={`/missas/editar?id=${mass.id}`}>Editar</Link>
													<button type="button" className="missa-remove" onClick={() => requestDelete(mass.id)}>
														Remover
													</button>
												</div>
											</article>
										))}
									</div>
								)}
              </>
            )}
          </ClientPagination>
        </section>
      </div>

      <ConfirmDialog
        open={openConfirmDelete}
        onOpenChange={setOpenConfirmDelete}
        title="Excluir Missa"
        description="Deseja remover essa Missa do Sistema? Não será possível recuperar após a confirmação"
        confirmText="Sim, excluir"
        cancelText="Cancelar"
        variant="danger"
        loading={loading}
        onConfirm={confirmDelete}
      />
    </main>
  );
}
