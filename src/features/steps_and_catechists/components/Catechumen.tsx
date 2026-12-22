type CatechumenProps = {
  firstName: string;
  lastName: string;
  currentFrequency: number;
  totalFrequency: number;
};

function Frequency({ label, value, yearly = false }: { label: string; value: number; yearly?: boolean }) {
  const percent = Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
  return <div className="sc-frequency">
    <div className="sc-frequency-label"><span>{label}</span><strong>{percent.toFixed(1)}%</strong></div>
    <div className="sc-track" aria-hidden="true">
      <div className={yearly ? "sc-fill sc-fill-year" : "sc-fill"} style={{ width: `${percent}%` }} />
    </div>
  </div>;
}

export default function Catechumen({ firstName, lastName, currentFrequency, totalFrequency }: CatechumenProps) {
  return <article className="sc-student">
    <h3>{firstName} {lastName}</h3>
    <Frequency label="Presença atual" value={currentFrequency} />
    <Frequency label="Presença total no ano" value={totalFrequency} yearly />
  </article>;
}
