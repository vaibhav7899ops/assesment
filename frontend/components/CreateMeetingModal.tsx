"use client";

import { Modal } from "@/components/Modal";
import { MeetingForm } from "@/components/MeetingForm";
import type { MeetingDetail } from "@/lib/types";

export function CreateMeetingModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (m: MeetingDetail) => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="New meeting" size="lg">
      <MeetingForm onCreated={onCreated} onCancel={onClose} />
    </Modal>
  );
}
