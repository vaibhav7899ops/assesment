"use client";

import { useState } from "react";
import { ActionItemsPanel } from "@/components/meeting/ActionItemsPanel";
import { CheckIcon, ListIcon, SparkleIcon } from "@/components/Icons";
import { formatTimestamp } from "@/lib/format";
import type { ActionItem, MeetingDetail } from "@/lib/types";

type Tab = "overview" | "actions" | "outline";

export function InsightsPanel({
  meeting,
  onSeek,
  onActionItemsChange,
}: {
  meeting: MeetingDetail;
  onSeek: (t: number) => void;
  onActionItemsChange: (items: ActionItem[]) => void;
}) {
  const [tab, setTab] = useState<Tab>("overview");

  const TABS: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "overview", label: "Overview", icon: <SparkleIcon width={16} height={16} /> },
    {
      id: "actions",
      label: "Action Items",
      icon: <CheckIcon width={16} height={16} />,
      badge: meeting.action_items.length,
    },
    { id: "outline", label: "Outline", icon: <ListIcon width={16} height={16} /> },
  ];

  return (
    <div className="card flex h-full flex-col">
      <div className="flex gap-1 border-b border-slate-100 p-2 dark:border-slate-800">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-sm font-medium transition ${
              tab === t.id
                ? "bg-brand-50 text-brand-700 dark:bg-brand-600/15 dark:text-brand-200"
                : "text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            {t.icon}
            <span className="hidden sm:inline">{t.label}</span>
            {t.badge ? (
              <span className="rounded-full bg-slate-200 px-1.5 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                {t.badge}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-4 scroll-thin">
        {tab === "overview" && <Overview meeting={meeting} />}
        {tab === "actions" && (
          <ActionItemsPanel
            meetingId={meeting.id}
            items={meeting.action_items}
            onChange={onActionItemsChange}
          />
        )}
        {tab === "outline" && <Outline meeting={meeting} onSeek={onSeek} />}
      </div>
    </div>
  );
}

function Overview({ meeting }: { meeting: MeetingDetail }) {
  const s = meeting.summary;
  if (!s) {
    return (
      <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400 dark:border-slate-700">
        No AI summary was generated for this meeting.
      </p>
    );
  }
  return (
    <div className="space-y-5">
      <div className="rounded-xl bg-gradient-to-br from-brand-50 to-white p-4 dark:from-brand-600/10 dark:to-transparent">
        <p className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">
          <SparkleIcon width={14} height={14} /> AI Summary
        </p>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{s.gist}</p>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold">Overview</h4>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{s.overview}</p>
      </div>

      {s.bullets.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-semibold">Key points</h4>
          <ul className="space-y-2">
            {s.bullets.map((b) => (
              <li key={b.id} className="flex gap-2 text-sm text-slate-600 dark:text-slate-300">
                <span className="mt-2 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand-500" />
                {b.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Outline({
  meeting,
  onSeek,
}: {
  meeting: MeetingDetail;
  onSeek: (t: number) => void;
}) {
  if (meeting.chapters.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400 dark:border-slate-700">
        No outline available.
      </p>
    );
  }
  return (
    <ol className="relative space-y-1 border-l border-slate-200 pl-4 dark:border-slate-700">
      {meeting.chapters.map((c) => (
        <li key={c.id} className="relative">
          <span className="absolute -left-[1.30rem] top-2 h-2.5 w-2.5 rounded-full border-2 border-white bg-brand-500 dark:border-slate-900" />
          <button
            onClick={() => onSeek(c.start_time)}
            className="w-full rounded-lg p-2 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-sm font-semibold">{c.title}</span>
              <span className="text-xs tabular-nums text-brand-600 dark:text-brand-300">
                {formatTimestamp(c.start_time)}
              </span>
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {c.summary}
            </p>
          </button>
        </li>
      ))}
    </ol>
  );
}
