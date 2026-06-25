import { MeetingsExplorer } from "@/components/MeetingsExplorer";

export default function SearchPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Search</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Find meetings across your workspace by title or participant.
        </p>
      </div>
      <MeetingsExplorer showStats={false} />
    </div>
  );
}
