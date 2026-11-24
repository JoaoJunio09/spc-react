import Skeleton from 'react-loading-skeleton';

function HomeSkeleton() {
  return (
    <div
      className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased pb-16"
      aria-busy="true"
      aria-label="Carregando página inicial"
    >
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <section className="mb-10 bg-gradient-to-r from-amber-500 to-orange-600 rounded-2.5xl p-6 sm:p-8 md:p-10 shadow-lg shadow-amber-500/10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3 flex-1">
            <Skeleton width={150} height={24} borderRadius={999} baseColor="#fbbf24" highlightColor="#fcd34d" />
            <Skeleton width="60%" height={42} baseColor="#fbbf24" highlightColor="#fcd34d" />
            <Skeleton count={2} height={18} baseColor="#fbbf24" highlightColor="#fcd34d" />
          </div>
          <div className="w-full md:w-[220px] rounded-2xl p-5 bg-white/10 border border-white/10 space-y-2">
            <Skeleton width={64} height={12} baseColor="#fbbf24" highlightColor="#fcd34d" />
            <Skeleton height={24} baseColor="#fbbf24" highlightColor="#fcd34d" />
            <Skeleton width="70%" height={12} baseColor="#fbbf24" highlightColor="#fcd34d" />
          </div>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          <article className="bg-white p-6 sm:p-8 rounded-2.5xl border border-slate-200/80 shadow-sm">
            <div className="flex items-center gap-4">
              <Skeleton circle width={72} height={72} />
              <div className="flex-1 space-y-2">
                <Skeleton width={96} height={12} />
                <Skeleton width="65%" height={28} />
                <Skeleton width={72} height={16} />
              </div>
            </div>
            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between gap-4">
              <Skeleton width={220} height={14} />
              <Skeleton width={96} height={32} borderRadius={12} />
            </div>
          </article>

          <article className="bg-white p-6 sm:p-8 rounded-2.5xl border border-slate-200/80 shadow-sm">
            <div className="flex items-start gap-4">
              <Skeleton width={72} height={72} borderRadius={16} />
              <div className="flex-1 space-y-2">
                <Skeleton width={100} height={12} />
                <Skeleton width="55%" height={28} />
                <Skeleton width="75%" height={16} />
              </div>
            </div>
            <div className="mt-8 pt-5 border-t border-slate-100 flex items-center justify-between">
              <Skeleton width={140} height={14} />
              <Skeleton width={132} height={24} borderRadius={8} />
            </div>
          </article>
        </section>

        <section className="mb-10">
          <Skeleton width={160} height={24} className="mb-6" />
          <div className="week-grid" aria-hidden="true">
            {Array.from({ length: 7 }, (_, index) => (
              <div key={index} className="day-card pointer-events-none gap-2">
                <Skeleton width={54} height={14} />
                <Skeleton width={36} height={30} />
                <Skeleton width={46} height={18} borderRadius={999} />
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-5">
            <Skeleton width={240} height={48} borderRadius={12} />
          </div>
        </section>

        <section className="bg-white rounded-2.5xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-start justify-between gap-3">
            <Skeleton width={72} height={28} borderRadius={8} />
            <Skeleton width={112} height={24} borderRadius={6} />
          </div>
          <Skeleton width="55%" height={32} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5 border-y border-slate-100">
            {Array.from({ length: 3 }, (_, index) => (
              <div key={index} className="flex items-center gap-3.5">
                <Skeleton width={44} height={44} borderRadius={12} />
                <div className="flex-1 space-y-2">
                  <Skeleton width={64} height={12} />
                  <Skeleton height={18} />
                </div>
              </div>
            ))}
          </div>
          <Skeleton height={64} borderRadius={12} />
          <div className="flex flex-col sm:flex-row gap-4">
            <Skeleton className="flex-1" height={52} borderRadius={12} />
            <Skeleton className="flex-1" height={52} borderRadius={12} />
          </div>
        </section>
      </main>
    </div>
  );
}

export default HomeSkeleton;
