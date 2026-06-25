"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Avatar } from "@/components/Avatar";
import { SearchIcon, CloseIcon } from "@/components/Icons";
import { formatTimestamp } from "@/lib/format";
import type { Participant, Segment } from "@/lib/types";

const PALETTE = [
  "#7c5cff", "#ff6b6b", "#22b8cf", "#51cf66", "#fab005",
  "#f06595", "#5c7cfa", "#20c997", "#ff922b", "#845ef7",
];
function colorFor(name: string) {
  let sum = 0;
  for (const c of name) sum += c.charCodeAt(0);
  return PALETTE[sum % PALETTE.length];
}

function highlight(text: string, query: string) {
  if (!query.trim()) return text;
  const safe = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${safe})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? <mark key={i}>{part}</mark> : <span key={i}>{part}</span>,
  );
}

export function TranscriptPanel({
  segments,
  participants,
  currentTime,
  onSeek,
}: {
  segments: Segment[];
  participants: Participant[];
  currentTime: number;
  onSeek: (t: number) => void;
}) {
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);

  const colorMap = useMemo(() => {
    const map: Record<string, string> = {};
    participants.forEach((p) => (map[p.name.toLowerCase()] = p.avatar_color));
    return map;
  }, [participants]);

  const activeIdx = useMemo(() => {
    for (let i = segments.length - 1; i >= 0; i--) {
      if (currentTime >= segments[i].start_time) return i;
    }
    return -1;
  }, [segments, currentTime]);

  const matches = useMemo(() => {
    if (!query.trim()) return [];
    return segments
      .filter((s) => s.text.toLowerCase().includes(query.toLowerCase()))
      .map((s) => s.idx);
  }, [segments, query]);

  // Auto-scroll to the currently playing segment.
  useEffect(() => {
    if (query) return; // don't fight the user while searching
    activeRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [activeIdx, query]);

  return (
    <div className="card flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-slate-100 p-3 dark:border-slate-800">
        <div className="relative flex-1">
          <SearchIcon
            width={16}
            height={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            className="input py-1.5 pl-9 text-sm"
            placeholder="Search this transcript…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear search"
            >
              <CloseIcon width={16} height={16} />
            </button>
          )}
        </div>
        {query && (
          <span className="whitespace-nowrap text-xs text-slate-400">
            {matches.length} match{matches.length === 1 ? "" : "es"}
          </span>
        )}
      </div>

      <div ref={containerRef} className="flex-1 space-y-1 overflow-y-auto p-2 scroll-thin">
        {segments.map((seg, i) => {
          const isActive = i === activeIdx;
          const isMatch = matches.includes(seg.idx);
          const color = colorMap[seg.speaker.toLowerCase()] || colorFor(seg.speaker);
          if (query && !isMatch) return null;
          return (
            <button
              key={seg.id}
              ref={isActive ? activeRef : undefined}
              onClick={() => onSeek(seg.start_time)}
              className={`flex w-full gap-3 rounded-lg p-2.5 text-left transition ${
                isActive
                  ? "bg-brand-50 ring-1 ring-brand-200 dark:bg-brand-600/15 dark:ring-brand-700"
                  : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
              }`}
            >
              <Avatar name={seg.speaker} color={color} size={30} />
              <div className="min-w-0 flex-1">
                <div className="mb-0.5 flex items-baseline gap-2">
                  <span className="text-sm font-semibold" style={{ color }}>
                    {seg.speaker}
                  </span>
                  <span className="text-xs tabular-nums text-slate-400">
                    {formatTimestamp(seg.start_time)}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {highlight(seg.text, query)}
                </p>
              </div>
            </button>
          );
        })}

        {segments.length === 0 && (
          <p className="p-6 text-center text-sm text-slate-400">
            No transcript available for this meeting.
          </p>
        )}
        {query && matches.length === 0 && segments.length > 0 && (
          <p className="p-6 text-center text-sm text-slate-400">
            No lines match “{query}”.
          </p>
        )}
      </div>
    </div>
  );
}
