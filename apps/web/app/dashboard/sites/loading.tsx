export default function SitesLoading() {
  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="h-8 w-32 bg-slate-700 rounded-lg skeleton" />
          <div className="h-4 w-24 bg-slate-800 rounded mt-2 skeleton" />
        </div>
        <div className="h-9 w-24 bg-slate-700 rounded-lg skeleton" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-5"
          >
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 bg-slate-700 rounded-lg skeleton" />
              <div className="h-5 w-16 bg-slate-700 rounded-full skeleton" />
            </div>
            <div className="h-4 w-3/4 bg-slate-700 rounded mb-2 skeleton" />
            <div className="h-3 w-full bg-slate-800 rounded mb-4 skeleton" />
            <div className="flex gap-2 pt-3 border-t border-slate-700/50">
              <div className="flex-1 h-7 bg-slate-700/50 rounded-md skeleton" />
              <div className="flex-1 h-7 bg-slate-700/50 rounded-md skeleton" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
