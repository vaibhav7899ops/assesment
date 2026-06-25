"use client";

import { useRef, useState } from "react";
import { DocIcon, SparkleIcon, UploadIcon } from "@/components/Icons";
import { useToast } from "@/components/providers/ToastProvider";
import { api } from "@/lib/api";
import type { MeetingDetail } from "@/lib/types";

const SAMPLE = `[00:00] Alex: Welcome everyone, let's kick off the project sync.
[00:08] Jordan: Thanks Alex. I'll share the latest designs after this call.
[00:20] Sam: We need to finalize the API contract by Friday.
[00:32] Alex: Agreed. Let's make sure the docs are updated before launch.`;

export function MeetingForm({
  onCreated,
  onCancel,
}: {
  onCreated: (m: MeetingDetail) => void;
  onCancel?: () => void;
}) {
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [organizer, setOrganizer] = useState("");
  const [participants, setParticipants] = useState("");
  const [description, setDescription] = useState("");
  const [transcript, setTranscript] = useState("");
  const [format, setFormat] = useState("auto");
  const [generate, setGenerate] = useState(true);
  const [fileName, setFileName] = useState("");

  const handleFile = async (file: File) => {
    try {
      const res = await api.uploadTranscript(file);
      setTranscript(res.text);
      setFormat(res.format);
      setFileName(res.filename);
      if (!title) setTitle(file.name.replace(/\.[^.]+$/, ""));
      toast(`Loaded ${res.filename}`, "info");
    } catch {
      toast("Could not read that file", "error");
    }
  };

  const submit = async () => {
    if (!title.trim()) {
      toast("Please give the meeting a title", "error");
      return;
    }
    setSaving(true);
    try {
      const created = await api.createMeeting({
        title: title.trim(),
        description: description.trim(),
        meeting_date: date ? new Date(date).toISOString() : null,
        organizer: organizer.trim(),
        participants: participants
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean)
          .map((name) => ({ name })),
        transcript_text: transcript,
        transcript_format: format,
        generate_insights: generate,
      });
      toast("Meeting created", "success");
      onCreated(created);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed to create meeting", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Title *</label>
        <input
          className="input"
          placeholder="e.g. Q3 Planning Sync"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Date</label>
          <input
            type="datetime-local"
            className="input"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Organizer</label>
          <input
            className="input"
            placeholder="e.g. Priya Sharma"
            value={organizer}
            onChange={(e) => setOrganizer(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Participants</label>
        <input
          className="input"
          placeholder="Comma-separated names (auto-detected from transcript too)"
          value={participants}
          onChange={(e) => setParticipants(e.target.value)}
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Description</label>
        <input
          className="input"
          placeholder="Short description (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div>
        <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-medium">Transcript</label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="text-xs font-medium text-brand-600 hover:underline"
              onClick={() => {
                setTranscript(SAMPLE);
                setFormat("txt");
              }}
            >
              Insert sample
            </button>
            <button
              type="button"
              className="btn-outline !py-1.5 !text-xs"
              onClick={() => fileRef.current?.click()}
            >
              <UploadIcon width={15} height={15} /> Upload .txt / .vtt / .json
            </button>
          </div>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept=".txt,.vtt,.json"
          className="hidden"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
        />
        {fileName && (
          <p className="mb-1.5 inline-flex items-center gap-1.5 text-xs text-slate-500">
            <DocIcon width={14} height={14} /> {fileName} · format: {format}
          </p>
        )}
        <textarea
          className="input min-h-[140px] font-mono text-xs leading-relaxed scroll-thin"
          placeholder={"Paste transcript here, e.g.\n[00:00] Alice: Hello everyone…"}
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
        />
        <p className="mt-1 text-xs text-slate-400">
          Supports <code>Speaker: text</code> lines, WebVTT, or JSON segments.
        </p>
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-brand-100 bg-brand-50/60 p-3 dark:border-brand-900/50 dark:bg-brand-600/10">
        <input
          type="checkbox"
          checked={generate}
          onChange={(e) => setGenerate(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-brand-600"
        />
        <span className="text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-brand-700 dark:text-brand-200">
            <SparkleIcon width={15} height={15} /> Generate AI summary, key topics & action items
          </span>
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            Derived automatically from the transcript text.
          </span>
        </span>
      </label>

      <div className="flex justify-end gap-2 pt-1">
        {onCancel && (
          <button className="btn-outline" onClick={onCancel} disabled={saving}>
            Cancel
          </button>
        )}
        <button className="btn-primary" onClick={submit} disabled={saving}>
          {saving ? "Creating…" : "Create meeting"}
        </button>
      </div>
    </div>
  );
}
