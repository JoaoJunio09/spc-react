import Skeleton from 'react-loading-skeleton';

function MassesSkeleton() {
	return (
		<div role="status" aria-label="Carregando missas" aria-busy="true" className="flex flex-col gap-6">
			<span className="sr-only">Carregando missas</span>
			{[0, 1].map(index => (
				<article
					key={index}
					aria-hidden="true"
					className="bg-white rounded-2.5xl border border-slate-200/80 p-6 sm:p-8 shadow-sm flex flex-col gap-6 text-left"
				>
					<div className="space-y-3">
						<Skeleton width={72} height={26} borderRadius={8} />
						<Skeleton width="60%" height={32} />
					</div>

					<div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-5 border-t border-b border-slate-100 bg-slate-50/50 -mx-6 sm:-mx-8 px-6 sm:px-8">
						{[0, 1, 2].map(item => (
							<div key={item} className="flex items-center gap-3.5">
								<Skeleton width={44} height={44} borderRadius={12} />
								<div className="flex-1 space-y-1">
									<Skeleton width={56} height={12} />
									<Skeleton width="85%" height={18} />
								</div>
							</div>
						))}
					</div>

					<Skeleton height={52} borderRadius={12} />
				</article>
			))}
		</div>
	);
}

export default MassesSkeleton;
