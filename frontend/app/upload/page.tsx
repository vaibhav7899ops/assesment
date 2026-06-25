"use client";

import { useRouter } from "next/navigation";
import { MeetingForm } from "@/components/MeetingForm";
import { UploadIcon } from "@/components/Icons";

export default function UploadPage() {
  const router = useRouter();
  return (
    <div className="mx-auto max-w-2xl px-4 py-7 sm:px-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-flame text-white">
          <UploadIcon />
        </span>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Upload a meeting</h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Upload or paste a transcript and we&apos;ll generate notes automatically.
          </p>
        </div>
      </div>

      <div className="card p-6">
        <MeetingForm onCreated={(m) => router.push(`/meetings/${m.id}`)} />
      </div>
    </div>
  );
}
