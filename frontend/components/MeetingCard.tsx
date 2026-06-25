import Link from "next/link";
import { AvatarStack } from "@/components/Avatar";
import { CheckIcon, ClockIcon, PlayIcon } from "@/components/Icons";
import { formatDuration, relativeDate } from "@/lib/format";
import type { MeetingListItem } from "@/lib/types";

export function MeetingCard({ meeting }: { meeting: MeetingListItem }) {
  return (
    <Link
      href={`/meetings/${meeting.id}`}
      className="card group flex flex-col p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-pop dark:hover:border-brand-700"
    >
      <div className="mb-3 flex items-start gap-3">
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-flame text-white">
          <PlayIcon width={16} height={16} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-semibold leading-snug group-hover:text-brand-700 dark:group-hover:text-brand-300">
            {meeting.title}
          </h3>
          <p className="mt-0.5 text-xs text-slate-400">{relativeDate(meeting.meeting_date)}</p>
        </div>
      </div>

      {meeting.gist && (
        <p className="mb-4 line-clamp-2 text-sm text-slate-500 dark:text-slate-400">
          {meeting.gist}
        </p>
      )}

      <div className="mt-auto flex items-center justify-between">
        <AvatarStack people={meeting.participants} max={4} size={28} />
        <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <ClockIcon width={14} height={14} />
            {formatDuration(meeting.duration_seconds)}
          </span>
          {meeting.action_item_count > 0 && (
            <span className="inline-flex items-center gap-1">
              <CheckIcon width={14} height={14} />
              {meeting.action_item_count}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
