"use client";

import { PauseIcon, PlayIcon } from "@/components/Icons";
import { formatTimestamp } from "@/lib/format";

export function MediaPlayer({
  title,
  playing,
  currentTime,
  duration,
  rate,
  onTogglePlay,
  onSeek,
  onSkip,
  onRate,
}: {
  title: string;
  playing: boolean;
  currentTime: number;
  duration: number;
  rate: number;
  onTogglePlay: () => void;
  onSeek: (t: number) => void;
  onSkip: (delta: number) => void;
  onRate: (r: number) => void;
}) {
  const pct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="card flex items-center gap-4 p-4">
      <button
        onClick={onTogglePlay}
        className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm transition hover:bg-brand-700"
        aria-label={playing ? "Pause" : "Play"}
      >
        {playing ? <PauseIcon width={22} height={22} /> : <PlayIcon width={22} height={22} />}
      </button>

      <div className="hidden items-center gap-1 sm:flex">
        <button
          onClick={() => onSkip(-10)}
          className="btn-ghost !px-2 text-xs font-semibold"
          title="Back 10s"
        >
          −10s
        </button>
        <button
          onClick={() => onSkip(10)}
          className="btn-ghost !px-2 text-xs font-semibold"
          title="Forward 10s"
        >
          +10s
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className="truncate text-sm font-medium">{title}</p>
        <div className="flex items-center gap-3">
          <span className="w-12 text-right text-xs tabular-nums text-slate-500">
            {formatTimestamp(currentTime)}
          </span>
          <div className="relative flex-1">
            <input
              type="range"
              min={0}
              max={Math.max(duration, 1)}
              step={0.1}
              value={Math.min(currentTime, duration)}
              onChange={(e) => onSeek(Number(e.target.value))}
              className="seekbar relative z-10 w-full cursor-pointer appearance-none bg-transparent"
              aria-label="Seek"
            />
            <div className="pointer-events-none absolute left-0 top-1/2 h-1.5 w-full -translate-y-1/2 rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full rounded-full bg-brand-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
          <span className="w-12 text-xs tabular-nums text-slate-500">
            {formatTimestamp(duration)}
          </span>
        </div>
      </div>

      <button
        onClick={() => onRate(rate >= 2 ? 0.5 : rate + 0.5)}
        className="btn-outline hidden !px-2.5 !py-1.5 text-xs font-semibold tabular-nums sm:inline-flex"
        title="Playback speed"
      >
        {rate}×
      </button>
    </div>
  );
}
