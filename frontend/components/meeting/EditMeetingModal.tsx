"use client";

import { useState } from "react";
import { Modal } from "@/components/Modal";
import { useToast } from "@/components/providers/ToastProvider";
import { api } from "@/lib/api";
import type { MeetingDetail } from "@/lib/types";

function toLocalInput(iso: string) {
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

export function EditMeetingModal({
  meeting,
  open,
  onClose,
  onSaved,
}: {
  meeting: MeetingDetail;
  open: boolean;
  onClose: () => void;
  onSaved: (m: MeetingDetail) => void;
}) {
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState(meeting.title);
  const [date, setDate] = useState(toLocalInput(meeting.meeting_date));
  const [organizer, setOrganizer] = useState(meeting.organizer);
  const [description, setDescription] = useState(meeting.description);
  const [participants, setParticipants] = useState(
    meeting.participants.map((p) => p.name).join(", "),
  );

  const save = async () => {
    if (!title.trim()) {
      toast("Title cannot be empty", "error");
      return;
    }
    setSaving(true);
    try {
      const updated = await api.updateMeeting(meeting.id, {
        title: title.trim(),
        description: description.trim(),
        meeting_date: new Date(date).toISOString(),
        organizer: organizer.trim(),
        participants: participants
          .split(",")
          .map((p) => p.trim())
          .filter(Boolean)
          .map((name) => ({ name })),
      });
      toast("Meeting updated", "success");
      onSaved(updated);
      onClose();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Update failed", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit meeting"
      footer={
        <>
          <button className="btn-outline" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium">Title</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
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
              value={organizer}
              onChange={(e) => setOrganizer(e.target.value)}
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Participants</label>
          <input
            className="input"
            value={participants}
            onChange={(e) => setParticipants(e.target.value)}
            placeholder="Comma-separated names"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <input
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>
    </Modal>
  );
}
