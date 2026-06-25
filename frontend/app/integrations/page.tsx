import { ComingSoon } from "@/components/ComingSoon";

export default function IntegrationsPage() {
  return (
    <ComingSoon
      title="Integrations"
      description="Connect Fireflies to your calendar, conferencing and CRM tools."
      items={[
        { name: "Zoom", note: "Auto-record & transcribe Zoom calls", emoji: "🎥" },
        { name: "Google Meet", note: "Bot joins your Meet calls", emoji: "📹" },
        { name: "Google Calendar", note: "Sync upcoming meetings", emoji: "📅" },
        { name: "Salesforce", note: "Push notes to opportunities", emoji: "☁️" },
        { name: "Slack", note: "Share summaries to channels", emoji: "💬" },
        { name: "Notion", note: "Export notes to your workspace", emoji: "📝" },
      ]}
    />
  );
}
