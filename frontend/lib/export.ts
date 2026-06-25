import { formatTimestamp, formatDateTime, formatDuration } from "./format";
import type { MeetingDetail } from "./types";

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "meeting";
}

export function exportTranscriptTxt(m: MeetingDetail) {
  const lines = [
    m.title,
    formatDateTime(m.meeting_date),
    "",
    ...m.segments.map((s) => `[${formatTimestamp(s.start_time)}] ${s.speaker}: ${s.text}`),
  ];
  download(`${slug(m.title)}-transcript.txt`, lines.join("\n"), "text/plain");
}

export function exportSummaryMarkdown(m: MeetingDetail) {
  const out: string[] = [];
  out.push(`# ${m.title}\n`);
  out.push(`**Date:** ${formatDateTime(m.meeting_date)}  `);
  out.push(`**Duration:** ${formatDuration(m.duration_seconds)}  `);
  out.push(`**Participants:** ${m.participants.map((p) => p.name).join(", ") || "—"}\n`);

  if (m.summary) {
    out.push(`## Summary\n`);
    out.push(`${m.summary.overview}\n`);
    if (m.summary.bullets.length) {
      out.push(`### Key points`);
      m.summary.bullets.forEach((b) => out.push(`- ${b.text}`));
      out.push("");
    }
  }
  if (m.chapters.length) {
    out.push(`## Outline`);
    m.chapters.forEach((c) =>
      out.push(`- **${formatTimestamp(c.start_time)} — ${c.title}**: ${c.summary}`),
    );
    out.push("");
  }
  if (m.action_items.length) {
    out.push(`## Action items`);
    m.action_items.forEach((a) =>
      out.push(`- [${a.completed ? "x" : " "}] ${a.text}${a.assignee ? ` _(${a.assignee})_` : ""}`),
    );
    out.push("");
  }
  download(`${slug(m.title)}-summary.md`, out.join("\n"), "text/markdown");
}
