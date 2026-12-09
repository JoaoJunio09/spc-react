import Skeleton, { SkeletonTheme } from "react-loading-skeleton";

export default function IndividualPresenceSkeleton() {
  return (
    <SkeletonTheme baseColor="#e2e8f0" highlightColor="#f1f5f9">
      <div className="min-h-screen bg-slate-50 text-left pb-16">
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          {/* Apresentação */}
          <section className="mb-6">
            <div className="flex gap-3 justify-between items-center flex-wrap">
              <div className="w-full sm:w-auto">
                {/* Voltar */}
                <div className="flex items-center gap-2 mb-4">
                  <Skeleton width={16} height={16} borderRadius={4} />
                  <Skeleton width={45} height={14} borderRadius={4} />
                </div>

                {/* Título + descrição */}
                <div className="flex flex-col gap-2">
                  <div className="w-4/5 sm:w-[340px] h-[30px] sm:h-[36px]">
                    <Skeleton width="100%" height="100%" borderRadius={8} containerClassName="block h-full" />
                  </div>
                  <div className="w-full sm:w-[520px] h-[16px]">
                    <Skeleton width="100%" height="100%" borderRadius={4} containerClassName="block h-full" />
                  </div>
                  <div className="w-2/3 sm:hidden h-[16px]">
                    <Skeleton width="100%" height="100%" borderRadius={4} containerClassName="block h-full" />
                  </div>
                </div>
              </div>

              {/* Botão Gerar Relatório */}
              <Skeleton width={190} height={52} borderRadius={12} />
            </div>
          </section>

          {/* Dados do Estudante */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-7 mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-100">
              <div className="flex flex-col gap-2 w-full sm:w-auto">
                <div className="w-3/4 sm:w-[280px] h-[28px]">
                  <Skeleton width="100%" height="100%" borderRadius={8} containerClassName="block h-full" />
                </div>
                <Skeleton width={150} height={14} borderRadius={4} />

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-1">
                  <Skeleton width={90} height={12} borderRadius={4} />
                  <Skeleton width={90} height={12} borderRadius={4} />
                </div>
              </div>

              {/* Badge de Status de Frequência */}
              <Skeleton width={150} height={40} borderRadius={12} />
            </div>

            {/* Indicadores de Frequência */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="w-full h-[100px]">
                  <Skeleton width="100%" height="100%" borderRadius={20} containerClassName="block h-full" />
                </div>
              ))}
            </div>

            {/* Barra Visual de Frequência */}
            <div className="pt-4 border-t border-slate-100 flex flex-col gap-2">
              <Skeleton width={150} height={14} borderRadius={4} />
              <Skeleton width="100%" height={12} borderRadius={999} />
            </div>
          </section>

          {/* Filtros */}
          <section className="mb-8 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1.5">
                <Skeleton width={110} height={12} borderRadius={4} />
                <Skeleton width={130} height={20} borderRadius={6} />
              </div>

              <div className="flex gap-1 w-full sm:w-auto">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="flex-1 sm:flex-initial sm:w-[90px] h-[34px]">
                    <Skeleton width="100%" height="100%" borderRadius={8} containerClassName="block h-full" />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Timeline */}
          <div className="relative pl-6 sm:pl-8">
            <div className="absolute left-[10px] sm:left-[13px] top-4 bottom-4 w-[2px] bg-slate-200" />

            {Array.from({ length: 3 }).map((_, i) => (
              <article key={i} className="relative mb-6 last:mb-0">
                <div className="absolute -left-[21px] sm:-left-[25px] top-2 w-3.5 h-3.5 rounded-full border-2 border-white ring-4 ring-slate-100 bg-slate-300" />

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5">
                  {/* Cabeçalho */}
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3.5 border-b border-slate-100">
                    <div className="flex flex-col gap-2 w-full sm:w-auto">
                      <div className="w-3/4 sm:w-[260px] h-[22px]">
                        <Skeleton width="100%" height="100%" borderRadius={6} containerClassName="block h-full" />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Skeleton circle width={14} height={14} />
                        <Skeleton width={160} height={12} borderRadius={4} />
                      </div>
                    </div>

                    <Skeleton width={90} height={26} borderRadius={8} />
                  </div>

                  {/* Detalhes */}
                  <div className="pt-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                      <div className="flex items-center gap-1.5">
                        <Skeleton circle width={16} height={16} />
                        <Skeleton width={80} height={12} borderRadius={4} />
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Skeleton circle width={16} height={16} />
                        <Skeleton width={45} height={12} borderRadius={4} />
                      </div>
                    </div>

                    <div className="w-full sm:w-[220px] h-[26px]">
                      <Skeleton width="100%" height="100%" borderRadius={8} containerClassName="block h-full" />
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </main>
      </div>
    </SkeletonTheme>
  );
}