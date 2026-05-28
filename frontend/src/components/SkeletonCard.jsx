const SkeletonCard = () => (
  <div className="card p-4 animate-pulse">
    <div className="flex items-start justify-between gap-2 mb-3">
      <div className="h-4 bg-slate-700/80 rounded-md w-2/3" />
      <div className="h-5 bg-slate-700/80 rounded-full w-16 shrink-0" />
    </div>
    <div className="space-y-2 mb-4">
      <div className="h-3 bg-slate-700/50 rounded w-full" />
      <div className="h-3 bg-slate-700/50 rounded w-4/5" />
    </div>
    <div className="flex items-center justify-between pt-3 border-t border-slate-700/50">
      <div className="h-3 bg-slate-700/50 rounded w-14" />
      <div className="flex gap-1.5">
        <div className="h-6 w-14 bg-slate-700/50 rounded-md" />
        <div className="h-6 w-6 bg-slate-700/50 rounded-md" />
        <div className="h-6 w-6 bg-slate-700/50 rounded-md" />
      </div>
    </div>
  </div>
);

export default SkeletonCard;
