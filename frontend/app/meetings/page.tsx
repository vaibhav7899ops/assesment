import { MeetingsExplorer } from "@/components/MeetingsExplorer";

export default function MeetingsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">My Meetings</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Browse, search and filter every meeting in your workspace.
        </p>
      </div>
      <MeetingsExplorer showStats={false} />
    </div>
  );
}
