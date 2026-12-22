import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import useCatechumenService from "../../../hooks/useCatechumenService";
import { FormatStep } from "../../../utils/FormatStep";
import useStepsAndCatechists from "../hooks/useStepsAndCatechists";
import Catechumen from "./Catechumen";
import { ListState, stepsPath } from "./StepsAndCatechists";

function unitName(unit: string | null | undefined) {
  if (unit === "SAO_SEBASTIAO") return "Paróquia São Sebastião";
  if (unit === "DIVINO_ESPIRITO_SANTO") return "Comunidade Divino Espírito Santo";
  return "Não informada";
}

function StepStudents({ id }: { id: number }) {
  const service = useCatechumenService();
  const [page, setPage] = useState(0);
  const students = useQuery({
    queryKey: ["step-catechumens", id, page],
    queryFn: ({ signal }) => service.filter({ stepId: id, pageable: { page, size: 20 }, signal })
  });
  const list = students.data?._embedded?.catechumens ?? [];
  const pages = students.data?.page.totalPages ?? 0;
  return <section className="sc-section" aria-labelledby="sc-students-title">
    <div className="sc-section-heading"><h2 id="sc-students-title">Catequizandos</h2></div>
    <ListState loading={students.isPending} error={students.isError}
      empty={students.isSuccess && list.length === 0 && "Nenhum catequizando vinculado a esta turma."}
      retry={() => void students.refetch()} />
    <div className="sc-students">
      {list.map(student => <Catechumen key={student.id} firstName={student.firstName}
        lastName={student.lastName} currentFrequency={student.currentFrequency}
        totalFrequency={student.totalFrequency} />)}
    </div>
    {pages > 1 && <nav className="sc-pagination" aria-label="Páginas de catequizandos">
      <button type="button" disabled={page === 0 || students.isFetching} onClick={() => setPage(p => p - 1)}>Anterior</button>
      <span>Página {page + 1} de {pages}</span>
      <button type="button" disabled={page + 1 >= pages || students.isFetching} onClick={() => setPage(p => p + 1)}>Próxima</button>
    </nav>}
  </section>;
}

export default function StepsAndCatechistsDetails({ kind }: { kind: "step" | "catechist" }) {
  const { id } = useParams();
  const { steps, catechists } = useStepsAndCatechists();
  const query = kind === "step" ? steps : catechists;
  const step = kind === "step" ? steps.data?.find(s => String(s.id) === id) : undefined;
  const catechist = kind === "catechist" ? catechists.data?.find(c => String(c.id) === id) : undefined;
  return <main className="sc-page">
    <div className="sc-container">
      <Link className="sc-back" to={stepsPath}><ArrowLeft size={18} aria-hidden="true" /> Voltar para turmas e catequistas</Link>
      <ListState loading={query.isPending} error={query.isError} empty={false} retry={() => void query.refetch()} />
      {!query.isPending && !query.isError && !step && !catechist &&
        <p className="sc-state">{kind === "step" ? "Turma não encontrada." : "Catequista não encontrado."}</p>}
      {step && <>
        <header className="sc-intro page-heading"><h1>{FormatStep.format(step.stepName)}</h1><p>Detalhes da turma</p></header>
        <section className="sc-detail-panel">
          <h2>Informações da turma</h2>
          <dl className="sc-fields">
            <div><dt>Comunidade ou paróquia</dt><dd>{unitName(step.communityOrParish)}</dd></div>
          </dl>
          <h3 className="sc-subheading">Responsáveis</h3>
          {step.catechists?.length ? <div className="sc-names">
            {step.catechists.map(c => <Link key={c.id} to={`${stepsPath}/catequistas/${c.id}`}>{c.firstName} {c.lastName}</Link>)}
          </div> : <p>Sem catequista vinculado.</p>}
        </section>
        <StepStudents key={step.id} id={step.id} />
      </>}
      {catechist && <>
        <header className="sc-intro page-heading"><h1>{catechist.firstName} {catechist.lastName}</h1><p>Detalhes do catequista</p></header>
        <section className="sc-detail-panel">
          <h2>Informações</h2>
          <dl className="sc-fields">
            <div><dt>Nome</dt><dd>{catechist.firstName} {catechist.lastName}</dd></div>
            <div><dt>Turma</dt><dd>{catechist.step ? FormatStep.format(catechist.step.stepName) : "Sem turma vinculada"}</dd></div>
            <div><dt>Comunidade ou paróquia</dt><dd>{unitName(catechist.communityOrParish)}</dd></div>
            {catechist.userName && <div><dt>Usuário</dt><dd>{catechist.userName}</dd></div>}
          </dl>
        </section>
      </>}
    </div>
  </main>;
}
