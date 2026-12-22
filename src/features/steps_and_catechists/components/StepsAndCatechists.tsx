import { ArrowRight, BookOpen, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { FormatStep } from "../../../utils/FormatStep";
import useStepsAndCatechists from "../hooks/useStepsAndCatechists";
import "../styles/stepsAndCatechists.css";

export const stepsPath = "/etapas-e-catequistas";

export function ListState({ loading, error, empty, retry }: {
  loading: boolean; error: boolean; empty: string | false; retry: () => void;
}) {
  if (loading) return <p className="sc-state" role="status">Carregando informações…</p>;
  if (error) return <div className="sc-state" role="alert">
    <p>Não foi possível carregar os dados. Tente novamente.</p>
    <button type="button" className="sc-retry" onClick={retry}>Tentar novamente</button>
  </div>;
  if (empty) return <p className="sc-state">{empty}</p>;
  return null;
}

export default function StepsAndCatechists() {
  const { catechists, steps } = useStepsAndCatechists();
  return <main className="sc-page">
    <div className="sc-container">
      <header className="sc-intro page-heading">
        <h1>Turmas e catequistas</h1>
        <p>Consulte as turmas da catequese e os catequistas responsáveis.</p>
      </header>
      <section className="sc-section" aria-labelledby="sc-steps-title">
        <div className="sc-section-heading"><h2 id="sc-steps-title">Turmas da catequese</h2></div>
        <ListState loading={steps.isPending} error={steps.isError}
          empty={steps.data?.length === 0 && "Nenhuma turma cadastrada."} retry={() => void steps.refetch()} />
        <div className="sc-grid">
          {steps.data?.map(step => <Link className="sc-card" key={step.id} to={`${stepsPath}/turmas/${step.id}`}>
            <span className="sc-icon"><BookOpen size={21} aria-hidden="true" /></span>
            <span className="sc-card-text"><strong>{FormatStep.format(step.stepName)}</strong>
              <span>{step.catechists?.map(c => `${c.firstName} ${c.lastName}`).join(", ") || "Sem catequista vinculado"}</span>
            </span>
            <ArrowRight className="sc-arrow" size={20} aria-hidden="true" />
          </Link>)}
        </div>
      </section>
      <section className="sc-section" aria-labelledby="sc-catechists-title">
        <div className="sc-section-heading"><h2 id="sc-catechists-title">Catequistas</h2></div>
        <ListState loading={catechists.isPending} error={catechists.isError}
          empty={catechists.data?.length === 0 && "Nenhum catequista cadastrado."} retry={() => void catechists.refetch()} />
        <div className="sc-grid">
          {catechists.data?.map(c => <Link className="sc-card" key={c.id} to={`${stepsPath}/catequistas/${c.id}`}>
            <span className="sc-icon"><Users size={21} aria-hidden="true" /></span>
            <span className="sc-card-text"><strong>{c.firstName} {c.lastName}</strong>
              <span>{c.step ? FormatStep.format(c.step.stepName) : "Sem turma vinculada"}</span>
            </span>
            <ArrowRight className="sc-arrow" size={20} aria-hidden="true" />
          </Link>)}
        </div>
      </section>
    </div>
  </main>;
}
