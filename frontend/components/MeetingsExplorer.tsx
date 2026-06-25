"use client";

import { useEffect, useMemo, useState } from "react";
import { MeetingCard } from "@/components/MeetingCard";
import { ClockIcon, MeetingsIcon, SearchIcon, CheckIcon } from "@/components/Icons";
import { api } from "@/lib/api";
import { formatDuration } from "@/lib/format";
import type { MeetingListItem } from "@/lib/types";

const SORTS = [
  { value: "recent", label: "Most recent" },
  { value: "oldest", label: "Oldest first" },
  { value: "title", label: "Title (A–Z)" },
  { value: "duration", label: "Longest" },
];

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-600/15 dark:text-brand-300">
        {icon}
      </span>
      <div>
        <p className="text-xl font-bold leading-none">{value}</p>
        <p className="mt-1 text-xs text-slate-400">{label}</p>
      </div>
    </div>
  );
}

export function MeetingsExplorer({ showStats = true }: { showStats?: boolean }) {
  const [meetings, setMeetings] = useState<MeetingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [participant, setParticipant] = useState("");
  const [sort, setSort] = useState("recent");

  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => {
      api
        .listMeetings({ search, participant, sort })
        .then(setMeetings)
        .catch(() => setMeetings([]))
        .finally(() => setLoading(false));
    }, 250);
    return () => clearTimeout(t);
  }, [search, participant, sort]);

  const stats = useMemo(() => {
    const totalSec = meetings.reduce((a, m) => a + m.duration_seconds, 0);
    const actions = meetings.reduce((a, m) => a + m.action_item_count, 0);
    return { count: meetings.length, totalSec, actions };
  }, [meetings]);

  return (
    <div>
      {showStats && (
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Stat
            icon={<MeetingsIcon width={20} height={20} />}
            label="Meetings"
            value={String(stats.count)}
          />
          <Stat
            icon={<ClockIcon width={20} height={20} />}
            label="Total recorded"
            value={formatDuration(stats.totalSec)}
          />
          <Stat
            icon={<CheckIcon width={20} height={20} />}
            label="Action items"
            value={String(stats.actions)}
          />
        </div>
      )}

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <SearchIcon
            width={18}
            height={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            className="input pl-10"
            placeholder="Search meetings by title…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <input
          className="input sm:w-52"
          placeholder="Filter by participant"
          value={participant}
          onChange={(e) => setParticipant(e.target.value)}
        />
        <select
          className="input sm:w-44"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          {SORTS.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card h-40 animate-pulse bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : meetings.length === 0 ? (
        <div className="card flex flex-col items-center justify-center gap-2 py-16 text-center">
          <MeetingsIcon width={36} height={36} className="text-slate-300" />
          <p className="font-medium">No meetings found</p>
          <p className="text-sm text-slate-400">
            {search || participant
              ? "Try a different search or filter."
              : "Create your first meeting to get started."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {meetings.map((m) => (
            <MeetingCard key={m.id} meeting={m} />
          ))}
        </div>
      )}
    </div>
  );
}
