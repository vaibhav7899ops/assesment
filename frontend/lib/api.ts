import type {
  ActionItem,
  MeetingCreateInput,
  MeetingDetail,
  MeetingListItem,
  MeetingUpdateInput,
  User,
} from "./types";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
    ...init,
  });
  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || detail;
    } catch {
      /* ignore non-JSON error bodies */
    }
    throw new Error(detail);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export interface MeetingQuery {
  search?: string;
  participant?: string;
  sort?: string;
}

export const api = {
  me: () => request<User>("/api/me"),

  listMeetings: (q: MeetingQuery = {}) => {
    const params = new URLSearchParams();
    if (q.search) params.set("search", q.search);
    if (q.participant) params.set("participant", q.participant);
    if (q.sort) params.set("sort", q.sort);
    const qs = params.toString();
    return request<MeetingListItem[]>(`/api/meetings${qs ? `?${qs}` : ""}`);
  },

  getMeeting: (id: number | string) => request<MeetingDetail>(`/api/meetings/${id}`),

  createMeeting: (data: MeetingCreateInput) =>
    request<MeetingDetail>("/api/meetings", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateMeeting: (id: number, data: MeetingUpdateInput) =>
    request<MeetingDetail>(`/api/meetings/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteMeeting: (id: number) =>
    request<void>(`/api/meetings/${id}`, { method: "DELETE" }),

  addActionItem: (
    meetingId: number,
    data: { text: string; assignee?: string; completed?: boolean },
  ) =>
    request<ActionItem>(`/api/meetings/${meetingId}/action-items`, {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateActionItem: (
    meetingId: number,
    itemId: number,
    data: { text?: string; assignee?: string; completed?: boolean },
  ) =>
    request<ActionItem>(`/api/meetings/${meetingId}/action-items/${itemId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteActionItem: (meetingId: number, itemId: number) =>
    request<void>(`/api/meetings/${meetingId}/action-items/${itemId}`, {
      method: "DELETE",
    }),

  uploadTranscript: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${BASE}/api/meetings/upload-transcript`, {
      method: "POST",
      body: form,
    });
    if (!res.ok) throw new Error("Upload failed");
    return res.json() as Promise<{ filename: string; format: string; text: string }>;
  },
};
