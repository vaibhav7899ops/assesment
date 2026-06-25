import { MeetingsExplorer } from "@/components/MeetingsExplorer";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Home</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Your meetings, transcripts and AI notes in one place.
        </p>
      </div>
      <MeetingsExplorer />
    </div>
  );
}
