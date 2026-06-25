"""Seed the database with a default user and several rich sample meetings."""
from __future__ import annotations

from datetime import datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from . import crud, models, schemas

DEFAULT_USER = {
    "name": "Vaibhav Tapariya",
    "email": "vaibhav.tapariya@mindtickle.com",
    "avatar_color": "#7c5cff",
}

# Each entry: (title, description, days_ago, organizer, audio_url, transcript)
_NOW = datetime(2026, 6, 25, 10, 0, 0)

SAMPLE_AUDIO = "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"

_MEETINGS = [
    {
        "title": "Q3 Product Roadmap Planning",
        "description": "Quarterly planning to align engineering, design and product on Q3 priorities.",
        "days_ago": 1,
        "organizer": "Priya Sharma",
        "transcript": """[00:00] Priya Sharma: Alright everyone, thanks for joining the Q3 roadmap planning. Let's start by reviewing where we landed in Q2.
[00:18] Marcus Lee: Sure. We shipped the new dashboard and the export feature, but the mobile redesign slipped into Q3.
[00:34] Priya Sharma: Right, so the mobile redesign should be our top priority. We need to make sure it ships by mid-August.
[00:52] Elena Rodriguez: From a design standpoint the mobile flows are ready. I'll need engineering to confirm the API changes are feasible.
[01:15] Marcus Lee: The API work is doable but we'll need to refactor the auth layer first. I'll scope that out this week.
[01:38] Priya Sharma: Good. The second big theme is performance. Customers keep complaining about load times on large workspaces.
[02:02] Sahil Verma: I've been profiling the slow queries. We should add pagination to the meetings list and cache the summary generation.
[02:25] Priya Sharma: Let's make performance a formal workstream. Sahil, can you own that and put together a plan?
[02:40] Sahil Verma: Yes, I'll have a proposal ready by Friday.
[02:55] Elena Rodriguez: We should also revisit the onboarding flow. Activation has dropped since the last release.
[03:18] Priya Sharma: Agreed. Let's add an onboarding revamp as a stretch goal. Marcus, please make sure we track all of this in Linear.
[03:35] Marcus Lee: Will do. I'll create the epics and assign owners by tomorrow.
[03:50] Priya Sharma: Perfect. Let's reconvene next week to review the detailed plans. Thanks everyone.""",
    },
    {
        "title": "Weekly Engineering Standup",
        "description": "Team sync covering progress, blockers and deployment plans.",
        "days_ago": 2,
        "organizer": "Marcus Lee",
        "transcript": """[00:00] Marcus Lee: Morning team, let's run through quick updates. Sahil, want to start?
[00:10] Sahil Verma: Yesterday I finished the caching layer for summaries. Today I'll work on the pagination for the meetings endpoint. No blockers.
[00:32] Aisha Khan: I wrapped up the transcript search component. I'm blocked on the design tokens though, waiting on Elena.
[00:50] Elena Rodriguez: I'll get you the updated tokens right after standup, sorry for the delay.
[01:05] Marcus Lee: Great. Tom, how's the deployment pipeline coming along?
[01:15] Tom Becker: The staging pipeline is green. I need to add database migrations to the deploy step before we can promote to production.
[01:38] Marcus Lee: Let's make sure that's done before Thursday's release. Can you pair with Sahil on the migration scripts?
[01:52] Sahil Verma: Yeah, I'm free this afternoon, let's do it.
[02:08] Marcus Lee: One more thing, we have a customer escalation about export failing on large meetings. Aisha, can you take a look after the search work?
[02:25] Aisha Khan: Sure, I'll investigate the export bug today and report back.
[02:40] Marcus Lee: Thanks everyone, let's have a productive day.""",
    },
    {
        "title": "Sales Discovery Call — Acme Corp",
        "description": "Initial discovery call with Acme Corp to understand their meeting workflow needs.",
        "days_ago": 4,
        "organizer": "Daniel Owens",
        "transcript": """[00:00] Daniel Owens: Thanks for taking the time today. I'd love to learn more about how your team handles meeting notes currently.
[00:16] Jennifer Cole: Of course. Right now it's pretty chaotic. Everyone takes their own notes and important action items fall through the cracks.
[00:38] Daniel Owens: That's a common pain point. How many meetings would you say your team runs in a week?
[00:50] Jennifer Cole: Across the sales org, probably two hundred plus. It's a lot, and follow-ups are inconsistent.
[01:12] Daniel Owens: Got it. So automatic transcription and action-item extraction would save you significant time.
[01:30] Jennifer Cole: Definitely. We also need a searchable archive. Our reps constantly ask what a customer said three months ago.
[01:52] Daniel Owens: Our platform handles all of that. Every meeting is transcribed, summarized, and fully searchable across your workspace.
[02:14] Jennifer Cole: That sounds great. What about integrations with our CRM? We use Salesforce heavily.
[02:30] Daniel Owens: We have a native Salesforce integration that syncs notes and action items to the relevant opportunity automatically.
[02:50] Jennifer Cole: I'd need to see that in action. Can we set up a demo with my team next week?
[03:05] Daniel Owens: Absolutely. I'll send over some times and a follow-up email with case studies. We can tailor the demo to your sales workflow.
[03:22] Jennifer Cole: Perfect, looking forward to it.""",
    },
    {
        "title": "Design Review — Mobile App Redesign",
        "description": "Reviewing the high-fidelity mockups for the mobile app redesign.",
        "days_ago": 6,
        "organizer": "Elena Rodriguez",
        "transcript": """[00:00] Elena Rodriguez: Today I want to walk you through the high-fidelity mockups for the mobile redesign and get your feedback.
[00:18] Priya Sharma: Looks clean. I really like the new navigation. How does the transcript view work on smaller screens?
[00:36] Elena Rodriguez: Good question. On mobile we collapse the summary into a bottom sheet so the transcript gets full width.
[00:55] Marcus Lee: From an engineering perspective the bottom sheet is doable. We'll need to be careful about performance with long transcripts.
[01:14] Elena Rodriguez: I've added a virtualized list in the design spec so we only render visible segments.
[01:32] Aisha Khan: I love the new color system. The contrast is much better for accessibility now.
[01:48] Elena Rodriguez: Thanks, accessibility was a big focus. All the text now meets WCAG AA contrast ratios.
[02:05] Priya Sharma: One concern, the action items screen feels a bit cramped. Can we give it more breathing room?
[02:22] Elena Rodriguez: Sure, I'll revise the spacing and add more padding around each action item card.
[02:40] Marcus Lee: Once the designs are finalized, please export the assets and update the Figma component library.
[02:55] Elena Rodriguez: Will do. I'll incorporate the feedback and share the updated version by Wednesday.
[03:10] Priya Sharma: Great work Elena, this is looking really polished.""",
    },
    {
        "title": "Customer Onboarding — Globex Inc",
        "description": "Kickoff and onboarding session with the Globex implementation team.",
        "days_ago": 9,
        "organizer": "Rachel Green",
        "transcript": """[00:00] Rachel Green: Welcome to your onboarding session! Today we'll set up your workspace and walk through the core features.
[00:18] David Park: Thanks Rachel. We're excited to get started. Our team has about fifty people who'll be using the platform.
[00:38] Rachel Green: Great. First, let's get your workspace configured. I'll show you how to invite team members and set permissions.
[00:58] David Park: Can we organize meetings by team or department? We have sales, engineering and support all using it.
[01:18] Rachel Green: Yes, you can create channels for each department and route meetings automatically based on the calendar invite.
[01:40] David Park: That's exactly what we need. What about data retention and privacy controls?
[01:58] Rachel Green: You have full control over retention policies and can enable redaction for sensitive information.
[02:18] David Park: Good to know. Our compliance team will want to review that. Can you send documentation?
[02:34] Rachel Green: Absolutely, I'll send the security and compliance docs right after this call.
[02:50] David Park: Perfect. When can we expect the full team to be onboarded?
[03:06] Rachel Green: I'll schedule training sessions for each department over the next two weeks. I'll follow up with a calendar invite.
[03:24] David Park: Sounds great, thank you Rachel.""",
    },
]


def seed_if_empty(db: Session) -> None:
    """Populate the DB on first run only (idempotent)."""
    if db.execute(select(models.User)).scalars().first() is None:
        db.add(models.User(**DEFAULT_USER))
        db.commit()

    if db.execute(select(models.Meeting)).scalars().first() is not None:
        return  # already seeded

    for m in _MEETINGS:
        meeting_date = _NOW - timedelta(days=m["days_ago"])
        data = schemas.MeetingCreate(
            title=m["title"],
            description=m["description"],
            meeting_date=meeting_date,
            organizer=m["organizer"],
            audio_url=SAMPLE_AUDIO,
            transcript_text=m["transcript"],
            transcript_format="txt",
            generate_insights=True,
        )
        crud.create_meeting(db, data)
