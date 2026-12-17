export default function MassFormSkeleton() {
  return (
    <div className="mass-form-card mass-form-skeleton" role="status" aria-label="Carregando dados da missa">
      <span className="sr-only">Carregando dados da missa...</span>
      <div className="mass-form-fields" aria-hidden="true">
        {['wide', 'date', 'time', 'wide'].map((field, index) => (
          <div key={index} className={`mass-form-field ${field === 'wide' ? 'mass-form-field--wide' : ''}`}>
            <span className="mass-skeleton-label" />
            <span className="mass-skeleton-input" />
          </div>
        ))}
      </div>
    </div>
  );
}
