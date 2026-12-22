import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import FeedbackMessage from "../../../components/feedback/FeedbackMessage";
import type { CatechistResponse } from "../../../data/catechist/CatechistResponse";
import type { StepResponse } from "../../../data/step/StepResponse";
import { FormatStep } from "../../../utils/FormatStep";
import useStepsAndCatechists from "../hooks/useStepsAndCatechists";
import { stepsPath, unitName } from "../util/stepsAndCatechistsUtils";
import StepStudents from "./StepStudents";
import StepsSkeleton from "./StepsSkeleton";
import "../styles/stepsAndCatechists.css";

function StepDetails({ step }: { step: StepResponse }) {
  return (
    <>
      <section className="sc-detail-panel">
        <h1>Informações da turma</h1>
        <dl className="sc-fields">
          <div>
            <dt>Turma</dt>
            <dd>{FormatStep.format(step.stepName)}</dd>
          </div>
          <div>
            <dt>Comunidade ou paróquia</dt>
            <dd>{unitName(step.communityOrParish)}</dd>
          </div>
        </dl>

        <h2 className="sc-subheading">Responsáveis</h2>
        {step.catechists?.length ? (
          <div className="sc-names">
            {step.catechists.map(catechist => (
              <Link key={catechist.id} to={`${stepsPath}/catequistas/${catechist.id}`}>
                {catechist.firstName} {catechist.lastName}
              </Link>
            ))}
          </div>
        ) : (
          <p>Sem catequista vinculado.</p>
        )}
      </section>
      <StepStudents key={step.id} id={step.id} />
    </>
  );
}

function CatechistDetails({ catechist }: { catechist: CatechistResponse }) {
  return (
    <section className="sc-detail-panel">
      <h1>Informações do catequista</h1>
      <dl className="sc-fields">
        <div>
          <dt>Nome</dt>
          <dd>{catechist.firstName} {catechist.lastName}</dd>
        </div>
        <div>
          <dt>Turma</dt>
          <dd>{catechist.step ? FormatStep.format(catechist.step.stepName) : "Sem turma vinculada"}</dd>
        </div>
        <div>
          <dt>Comunidade ou paróquia</dt>
          <dd>{unitName(catechist.communityOrParish)}</dd>
        </div>
        {catechist.userName && (
          <div>
            <dt>Usuário</dt>
            <dd>{catechist.userName}</dd>
          </div>
        )}
      </dl>
    </section>
  );
}

export default function StepsAndCatechistsDetails({ kind }: { kind: "step" | "catechist" }) {
  const { id } = useParams();
  const { steps, catechists } = useStepsAndCatechists(kind);
  const query = kind === "step" ? steps : catechists;
  const step = kind === "step" ? steps.data?.find(item => String(item.id) === id) : undefined;
  const catechist = kind === "catechist" ? catechists.data?.find(item => String(item.id) === id) : undefined;
  const notFound = query.isSuccess && !step && !catechist;

  return (
    <main className="sc-page">
      <div className="sc-container">
        <Link className="sc-back" to={stepsPath}>
          <ArrowLeft size={18} aria-hidden="true" /> Voltar para turmas e catequistas
        </Link>

        {query.isPending && <StepsSkeleton variant="details" />}
        {query.isError && (
          <FeedbackMessage
            variant="error"
            role="alert"
            title="Erro ao carregar detalhes"
            message="Não foi possível carregar os detalhes."
            onRetry={() => void query.refetch()}
            retrying={query.isFetching}
          />
        )}

        {notFound && (
          <FeedbackMessage
            variant="info"
            title={kind === "step" ? "Turma não encontrada" : "Catequista não encontrado"}
            message="Verifique a lista e selecione outro registro."
          />
        )}
        {step && <StepDetails step={step} />}
        {catechist && <CatechistDetails catechist={catechist} />}
      </div>
    </main>
  );
}
