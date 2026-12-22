import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import FeedbackMessage from "../../../components/feedback/FeedbackMessage";
import useCatechumenService from "../../../hooks/useCatechumenService";
import Catechumen from "./Catechumen";
import StepsSkeleton from "./StepsSkeleton";

export default function StepStudents({ id }: { id: number }) {
  const service = useCatechumenService();
  const [page, setPage] = useState(0);
  const students = useQuery({
    queryKey: ["step-catechumens", id, page],
    queryFn: ({ signal }) => service.filter({
      stepId: id,
      pageable: { page, size: 20 },
      signal
    })
  });

  const list = students.data?._embedded?.catechumens ?? [];
  const totalPages = students.data?.page.totalPages ?? 0;

  return (
    <section className="sc-section" aria-labelledby="sc-students-title">
      <div className="sc-section-heading">
        <h2 id="sc-students-title">Catequizandos</h2>
      </div>

      {students.isPending && <StepsSkeleton variant="students" />}
      {students.isError && (
        <FeedbackMessage
          variant="error"
          role="alert"
          title="Erro ao carregar catequizandos"
          message="Não foi possível carregar os catequizandos desta turma."
          onRetry={() => void students.refetch()}
          retrying={students.isFetching}
        />
      )}
      {students.isSuccess && list.length === 0 && (
        <FeedbackMessage variant="info" title="Nenhum catequizando vinculado" message="Esta turma ainda não possui catequizandos." />
      )}

      <div className="sc-students">
        {list.map(student => (
          <Catechumen
            key={student.id}
            firstName={student.firstName}
            lastName={student.lastName}
            currentFrequency={student.currentFrequency}
            totalFrequency={student.totalFrequency}
          />
        ))}
      </div>

      {totalPages > 1 && (
        <nav className="sc-pagination" aria-label="Páginas de catequizandos">
          <button type="button" disabled={page === 0 || students.isFetching} onClick={() => setPage(p => p - 1)}>
            Anterior
          </button>
          <span>Página {page + 1} de {totalPages}</span>
          <button type="button" disabled={page + 1 >= totalPages || students.isFetching} onClick={() => setPage(p => p + 1)}>
            Próxima
          </button>
        </nav>
      )}
    </section>
  );
}
