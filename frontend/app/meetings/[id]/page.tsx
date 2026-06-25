"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { AvatarStack } from "@/components/Avatar";
import { ConfirmDialog } from "@/components/Modal";
import { EditMeetingModal } from "@/components/meeting/EditMeetingModal";
import { InsightsPanel } from "@/components/meeting/InsightsPanel";
import { MediaPlayer } from "@/components/meeting/MediaPlayer";
import { TranscriptPanel } from "@/components/meeting/TranscriptPanel";
import {
  CalendarIcon,
  ChevronLeftIcon,
  ClockIcon,
  DocIcon,
  EditIcon,
  TrashIcon,
  UsersIcon,
} from "@/components/Icons";
import { useToast } from "@/components/providers/ToastProvider";
import { api } from "@/lib/api";
import { exportSummaryMarkdown, exportTranscriptTxt } from "@/lib/export";
import { formatDateTime, formatDuration } from "@/lib/format";
import type { ActionItem, MeetingDetail } from "@/lib/types";

export default function MeetingDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const id = Number(params.id);

  const [meeting, setMeeting] = useState<MeetingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  // ---- Player state ----
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [rate, setRate] = useState(1);
  const [simulate, setSimulate] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .getMeeting(id)
      .then(setMeeting)
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const duration = (simulate ? 0 : audioDuration) || meeting?.duration_seconds || 0;

  // Simulated playback clock used when no real audio can play.
  useEffect(() => {
    if (!simulate || !playing) return;
    const interval = setInterval(() => {
      setCurrentTime((t) => {
        const next = t + 0.25 * rate;
        if (next >= duration) {
          setPlaying(false);
          return duration;
        }
        return next;
      });
    }, 250);
    return () => clearInterval(interval);
  }, [simulate, playing, rate, duration]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = rate;
  }, [rate]);

  const seek = useCallback(
    (t: number) => {
      setCurrentTime(t);
      if (!simulate && audioRef.current) {
        audioRef.current.currentTime = t;
      }
    },
    [simulate],
  );

  const togglePlay = () => {
    const audio = audioRef.current;
    if (simulate || !audio) {
      setPlaying((p) => !p);
      return;
    }
    if (playing) {
      audio.pause();
    } else {
      audio.play().catch(() => {
        // Audio source unavailable — fall back to a simulated timeline.
        setSimulate(true);
        setPlaying(true);
      });
    }
  };

  const skip = (delta: number) =>
    seek(Math.min(Math.max(currentTime + delta, 0), duration));

  const onActionItemsChange = (items: ActionItem[]) =>
    setMeeting((m) => (m ? { ...m, action_items: items } : m));

  const handleDelete = async () => {
    try {
      await api.deleteMeeting(id);
      toast("Meeting deleted", "info");
      router.push("/");
    } catch {
      toast("Could not delete meeting", "error");
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
        <div className="mb-4 h-8 w-64 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
        <div className="mb-4 h-20 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        <div className="grid gap-4 lg:grid-cols-5">
          <div className="h-[60vh] animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800 lg:col-span-3" />
          <div className="h-[60vh] animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800 lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (notFound || !meeting) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Meeting not found</h1>
        <Link href="/" className="btn-primary mt-4 inline-flex">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {meeting.audio_url && !simulate && (
        <audio
          ref={audioRef}
          src={meeting.audio_url}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => {
            const d = e.currentTarget.duration;
            if (Number.isFinite(d) && d > 0) setAudioDuration(d);
          }}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => setSimulate(true)}
          preload="metadata"
        />
      )}

      {/* Header */}
      <div className="mb-5">
        <Link
          href="/"
          className="mb-3 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-brand-600"
        >
          <ChevronLeftIcon width={16} height={16} /> Back to meetings
        </Link>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight">{meeting.title}</h1>
            {meeting.description && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {meeting.description}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CalendarIcon width={15} height={15} /> {formatDateTime(meeting.meeting_date)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ClockIcon width={15} height={15} /> {formatDuration(meeting.duration_seconds)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <UsersIcon width={15} height={15} /> {meeting.participants.length} participants
              </span>
            </div>
          </div>

          <div className="flex flex-shrink-0 items-center gap-2">
            <div className="relative">
              <button className="btn-outline" onClick={() => setExportOpen((o) => !o)}>
                <DocIcon width={16} height={16} /> Export
              </button>
              {exportOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setExportOpen(false)} />
                  <div className="absolute right-0 z-20 mt-1 w-56 animate-slide-up rounded-lg border border-slate-200 bg-white p-1 shadow-pop dark:border-slate-700 dark:bg-slate-900">
                    <button
                      className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                      onClick={() => {
                        exportTranscriptTxt(meeting);
                        setExportOpen(false);
                      }}
                    >
                      Transcript (.txt)
                    </button>
                    <button
                      className="block w-full rounded-md px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                      onClick={() => {
                        exportSummaryMarkdown(meeting);
                        setExportOpen(false);
                      }}
                    >
                      Summary &amp; notes (.md)
                    </button>
                  </div>
                </>
              )}
            </div>
            <button className="btn-outline" onClick={() => setEditOpen(true)}>
              <EditIcon width={16} height={16} /> Edit
            </button>
            <button
              className="btn-outline !text-rose-600 hover:!bg-rose-50 dark:hover:!bg-rose-950/40"
              onClick={() => setDeleteOpen(true)}
              aria-label="Delete meeting"
            >
              <TrashIcon width={16} height={16} />
            </button>
          </div>
        </div>

        <div className="mt-3">
          <AvatarStack people={meeting.participants} max={8} size={30} />
        </div>
      </div>

      {/* Media player */}
      <div className="mb-4">
        <MediaPlayer
          title={meeting.title}
          playing={playing}
          currentTime={currentTime}
          duration={duration}
          rate={rate}
          onTogglePlay={togglePlay}
          onSeek={seek}
          onSkip={skip}
          onRate={setRate}
        />
      </div>

      {/* Transcript + insights */}
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3 lg:h-[calc(100vh-19rem)]">
          <TranscriptPanel
            segments={meeting.segments}
            participants={meeting.participants}
            currentTime={currentTime}
            onSeek={seek}
          />
        </div>
        <div className="lg:col-span-2 lg:h-[calc(100vh-19rem)]">
          <InsightsPanel
            meeting={meeting}
            onSeek={seek}
            onActionItemsChange={onActionItemsChange}
          />
        </div>
      </div>

      <EditMeetingModal
        meeting={meeting}
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSaved={setMeeting}
      />
      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Delete meeting?"
        message={`"${meeting.title}" and its transcript, summary and action items will be permanently deleted.`}
        confirmLabel="Delete meeting"
      />
    </div>
  );
}
