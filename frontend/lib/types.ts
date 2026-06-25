export interface Participant {
  id: number;
  name: string;
  email: string;
  avatar_color: string;
}

export interface Segment {
  id: number;
  idx: number;
  speaker: string;
  start_time: number;
  end_time: number;
  text: string;
}

export interface SummaryBullet {
  id: number;
  idx: number;
  text: string;
}

export interface Summary {
  id: number;
  gist: string;
  overview: string;
  generated_at: string;
  bullets: SummaryBullet[];
}

export interface Chapter {
  id: number;
  idx: number;
  title: string;
  summary: string;
  start_time: number;
}

export interface ActionItem {
  id: number;
  idx: number;
  text: string;
  assignee: string;
  completed: boolean;
  due_date: string | null;
  created_at: string;
}

export interface MeetingListItem {
  id: number;
  title: string;
  meeting_date: string;
  duration_seconds: number;
  organizer: string;
  participants: Participant[];
  action_item_count: number;
  gist: string;
}

export interface MeetingDetail {
  id: number;
  title: string;
  description: string;
  meeting_date: string;
  duration_seconds: number;
  organizer: string;
  audio_url: string;
  created_at: string;
  updated_at: string;
  participants: Participant[];
  segments: Segment[];
  summary: Summary | null;
  chapters: Chapter[];
  action_items: ActionItem[];
}

export interface User {
  id: number;
  name: string;
  email: string;
  avatar_color: string;
}

export interface ParticipantInput {
  name: string;
  email?: string;
  avatar_color?: string;
}

export interface MeetingCreateInput {
  title: string;
  description?: string;
  meeting_date?: string | null;
  organizer?: string;
  audio_url?: string;
  participants?: ParticipantInput[];
  transcript_text?: string;
  transcript_format?: string;
  generate_insights?: boolean;
}

export interface MeetingUpdateInput {
  title?: string;
  description?: string;
  meeting_date?: string;
  organizer?: string;
  audio_url?: string;
  participants?: ParticipantInput[];
}
