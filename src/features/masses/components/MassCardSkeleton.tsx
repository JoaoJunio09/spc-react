export default function MassCardSkeleton() {
  return (
    <div className="missas-grid" role="status" aria-label="Carregando missas">
      <span className="sr-only">Carregando missas...</span>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="missa-card missa-skeleton" aria-hidden="true">
          <div className="missa-skeleton__date" />
          <div className="missa-skeleton__copy">
            <span className="missa-skeleton__title" />
            <span className="missa-skeleton__meta" />
          </div>
          <div className="missa-skeleton__actions">
            <span /><span />
          </div>
        </div>
      ))}
    </div>
  );
}
