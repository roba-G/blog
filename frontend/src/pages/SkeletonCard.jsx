const SkeletonCard = () => (
  <div className="bg-slate-800 p-6 rounded-xl animate-pulse space-y-4">
    <div className="h-6 bg-slate-700 rounded w-3/4"></div>
    <div className="space-y-2">
      <div className="h-4 bg-slate-700 rounded w-1/4"></div>
      <div className="h-4 bg-slate-700 rounded w-full"></div>
      <div className="h-4 bg-slate-700 rounded w-5/6"></div>
    </div>
  </div>
);

export default SkeletonCard;
