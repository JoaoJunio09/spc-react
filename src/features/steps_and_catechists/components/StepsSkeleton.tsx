type Props = {
  variant: "cards" | "details" | "students";
};

const labels: Record<Props["variant"], string> = {
  cards: "Carregando lista",
  details: "Carregando detalhes",
  students: "Carregando catequizandos"
};

function SkeletonCard({ variant }: { variant: Props["variant"] }) {
  if (variant === "details") return <div className="sc-detail-panel sc-skeleton-panel">
    <span className="sc-skeleton-line sc-skeleton-title" />
    <div className="sc-fields">
      {Array.from({ length: 3 }, (_, index) => <div className="sc-skeleton-copy" key={index}>
        <span className="sc-skeleton-line sc-skeleton-label" />
        <span className="sc-skeleton-line" />
      </div>)}
    </div>
  </div>;

  if (variant === "students") return <div className="sc-student sc-skeleton-copy">
    <span className="sc-skeleton-line sc-skeleton-title" />
    {Array.from({ length: 2 }, (_, index) => <div className="sc-skeleton-copy" key={index}>
      <span className="sc-skeleton-line sc-skeleton-label" />
      <span className="sc-skeleton-line" />
    </div>)}
  </div>;

  return <div className="sc-card">
    <span className="sc-skeleton-icon" />
    <span className="sc-card-text sc-skeleton-copy">
      <span className="sc-skeleton-line sc-skeleton-title" />
      <span className="sc-skeleton-line" />
    </span>
  </div>;
}

export default function StepsSkeleton({ variant }: Props) {
  const label = labels[variant];
  return <div role="status" aria-label={label}>
    <span className="sc-sr-only">{label}…</span>
    <div className={variant === "cards" ? "sc-grid" : variant === "students" ? "sc-students" : ""} aria-hidden="true">
      {Array.from({ length: variant === "details" ? 1 : 6 }, (_, index) =>
        <SkeletonCard key={index} variant={variant} />)}
    </div>
  </div>;
}
