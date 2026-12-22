import { ArrowRight, BookOpen, Users, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import FeedbackMessage from "../../../components/feedback/FeedbackMessage";
import { FormatStep } from "../../../utils/FormatStep";
import useStepsAndCatechists from "../hooks/useStepsAndCatechists";
import { stepsPath } from "../util/stepsAndCatechistsUtils";
import StepsSkeleton from "./StepsSkeleton";
import "../styles/stepsAndCatechists.css";

type EntityCardProps = {
  to: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

function EntityCard({ to, title, description, icon: Icon }: EntityCardProps) {
  return (
    <Link className="sc-card" to={to}>
      <span className="sc-icon"><Icon size={21} aria-hidden="true" /></span>
      <span className="sc-card-text">
        <strong>{title}</strong>
        <span>{description}</span>
      </span>
      <ArrowRight className="sc-arrow" size={20} aria-hidden="true" />
    </Link>
  );
}

export default function StepsAndCatechists() {
  const { catechists, steps } = useStepsAndCatechists();

  return (
    <main className="sc-page">
      <div className="sc-container">
        <header className="sc-intro page-heading">
          <h1>Turmas e catequistas</h1>
          <p>Consulte as turmas da catequese e os catequistas responsáveis.</p>
        </header>

        <section className="sc-section" aria-labelledby="sc-steps-title">
          <div className="sc-section-heading">
            <h2 id="sc-steps-title">Turmas da catequese</h2>
          </div>
          {steps.isPending && <StepsSkeleton variant="cards" />}
          {steps.isError && (
            <FeedbackMessage
              variant="error"
              role="alert"
              title="Erro ao carregar turmas"
              message="Não foi possível carregar as turmas."
              onRetry={() => void steps.refetch()}
              retrying={steps.isFetching}
            />
          )}
          {steps.isSuccess && steps.data.length === 0 && (
            <FeedbackMessage variant="info" title="Nenhuma turma cadastrada" message="As turmas aparecerão aqui quando forem cadastradas." />
          )}
          <div className="sc-grid">
            {steps.data?.map(step => (
              <EntityCard
                key={step.id}
                to={`${stepsPath}/turmas/${step.id}`}
                title={FormatStep.format(step.stepName)}
                description={step.catechists?.map(c => `${c.firstName} ${c.lastName}`).join(", ") || "Sem catequista vinculado"}
                icon={BookOpen}
              />
            ))}
          </div>
        </section>

        <section className="sc-section" aria-labelledby="sc-catechists-title">
          <div className="sc-section-heading">
            <h2 id="sc-catechists-title">Catequistas</h2>
          </div>
          {catechists.isPending && <StepsSkeleton variant="cards" />}
          {catechists.isError && (
            <FeedbackMessage
              variant="error"
              role="alert"
              title="Erro ao carregar catequistas"
              message="Não foi possível carregar os catequistas."
              onRetry={() => void catechists.refetch()}
              retrying={catechists.isFetching}
            />
          )}
          {catechists.isSuccess && catechists.data.length === 0 && (
            <FeedbackMessage variant="info" title="Nenhum catequista cadastrado" message="Os catequistas aparecerão aqui quando forem cadastrados." />
          )}
          <div className="sc-grid">
            {catechists.data?.map(catechist => (
              <EntityCard
                key={catechist.id}
                to={`${stepsPath}/catequistas/${catechist.id}`}
                title={`${catechist.firstName} ${catechist.lastName}`}
                description={catechist.step ? FormatStep.format(catechist.step.stepName) : "Sem turma vinculada"}
                icon={Users}
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
