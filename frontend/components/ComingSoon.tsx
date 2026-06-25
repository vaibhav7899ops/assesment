export function ComingSoon({
  title,
  description,
  items,
}: {
  title: string;
  description: string;
  items?: { name: string; note: string; emoji: string }[];
}) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-7 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
      </div>

      <div className="card flex flex-col items-center justify-center gap-2 border-dashed py-12 text-center">
        <span className="chip bg-brand-50 text-brand-700 dark:bg-brand-600/15 dark:text-brand-200">
          Coming soon
        </span>
        <p className="mt-2 max-w-md text-sm text-slate-500 dark:text-slate-400">
          This area is a placeholder in the demo. The core meeting, transcript and
          notes workflows are fully functional.
        </p>
      </div>

      {items && (
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((it) => (
            <div key={it.name} className="card flex items-center gap-3 p-4 opacity-80">
              <span className="text-2xl">{it.emoji}</span>
              <div>
                <p className="font-medium">{it.name}</p>
                <p className="text-xs text-slate-400">{it.note}</p>
              </div>
              <span className="chip ml-auto bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                Soon
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
