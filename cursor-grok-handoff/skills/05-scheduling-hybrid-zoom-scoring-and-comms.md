---
name: scheduling-hybrid-zoom-scoring-and-comms
description: Hybrid Master Zoom Pool + Per-Hearing Overrides, Excel & CSV bidirectional scheduling sync, fully configurable Scoring Engine with Rule 38 disparity alerts, and real-time role-scoped Comms & Chat powered by Supabase Realtime.
---

# Skill 05 — Hybrid Scheduling, Zoom Rooms, Configurable Scoring & Real-Time Comms

## 1. Hybrid Zoom Session Linking Model (`ZoomManagerPortal.tsx` & `platformConfig.ts`)
- **Master Zoom Room Pool (`ZoomRoomPoolItem[]`):**
  - Admins and Zoom Managers maintain reusable Zoom Host Accounts / Master Rooms (`name`, `hostEmail`, `joinUrl`, `meetingId`, `passcode`, `capacity`, `status`).
- **Per-Hearing Assignment + Override (`resolveHearingZoomInfo`):**
  - Each `HearingMatchup` links to a `zoomRoomId` from the Master Pool AND supports optional per-hearing overrides (`virtualRoomUrl`, `zoomMeetingId`, `zoomPasscode`, `zoomBreakoutRoom`).
  - Resolution priority: explicit per-hearing override → linked Master Zoom Room Pool entry → fallback display label.
  - Editing a Master Room updates all hearings referencing it automatically without breaking custom-overridden hearings.

## 2. Hybrid Scheduling + Excel & CSV Bidirectional Sync (`AdminScheduleManager.tsx` & `spreadsheetService.ts`)
- **Conflict-Aware Auto-Propose:** Generates round matchups while checking `arbitrator.conflictUniversities` against both Claimant and Respondent institutions and avoiding double-booking.
- **Always Editable (Pre- and Post-Publish):** Admins can edit pairings, rooms, venues, times, Zoom links, and tribunal seats both in Draft mode and after publishing (`isPublished: true`).
- **Bidirectional Spreadsheet Engine (`xlsx`):**
  - **Exports:** Download Teams roster, Arbitrators panel (including declared conflicts & KL availability), and Master Hearing Schedule in both **Excel (`.xlsx`)** and **CSV (`.csv`)**.
  - **Imports:** Upload edited or manually constructed schedules (`.xlsx` or `.csv`) with validation, row preview, entity matching by team code/institution and arbitrator name/email, and safe merge into live hearings.

## 3. Configurable Scoring Engine (`AdminScoringConfigurator.tsx` & `JudgeScoringSheet.tsx`)
- **Admin-Editable Rubric (`ConfigurableScoringEngine`):**
  - Add, remove, or edit evaluation criteria (`label`, `description`, `weight` / `maxPoints`).
  - Configure overall oralist score scale (`minScore`, `maxScore`, default `50–100`).
  - Edit performance band labels and score cutoffs (e.g., `Needs improvement 50–59`, `Good 60–74`, `Very good 75–90`, `Excellent 91–100`).
  - Configure **Rule 38 Arbitrator Spread Alert Threshold** (default `>= 15` points gap between tribunal members evaluating the same oralist).
- **Confidentiality (Rule 39):**
  - Arbitrators submit digital scoresheets into `JudgeScoringSheet.tsx`; live standings and cross-team averages remain strictly hidden in `StandingsPage.tsx` (Admin-only, enforced in PostgreSQL RLS).

## 4. Real-Time Comms & Chat (`SecureMessaging.tsx` & `chatService.ts`) via Supabase Realtime
Maintain simple, frictionless communications across every role while keeping Admin fully in command:
- **PostgreSQL Tables:** `chat_channels` and `chat_messages` with Supabase Realtime (`postgres_changes`) enabled AND strict RLS policies.
- **Five Role-Scoped Channels:**
  1. **Organising Committee Dispatch** (`type = 'announcement'` — all logged-in participants read; Admins post/pin urgent room or schedule alerts).
  2. **Hearing Room Tech & Zoom Desk** (`type = 'zoom_desk'` — Teams + Arbitrators ↔ Zoom Managers + Admins).
  3. **Arbitrator Bench Support** (`type = 'arbitrator_support'` — Arbitrators ↔ Admins, strictly invisible to Teams).
  4. **University Team Inquiry Threads** (`type = 'team_inquiry'`, scoped by `team_id` — Private per-team thread: Team ↔ Admins).
  5. **Internal Admin & Assistants Ops Channel** (`type = 'admin_ops'` — Admins + Master Admin only).
- **Key Features for Cursor + Grok to Implement:**
  - Real-time message streaming via `supabase.channel('chat:...').on('postgres_changes', ...)` with optimistic sends, sender role badges, timestamps, unread counts, and message search.
  - Admin controls to broadcast urgent alerts, pin notices, resolve/archive inquiry threads, and moderate/mute if needed.
  - Strictly enforce channel visibility in PostgreSQL RLS so no team can ever subscribe to or query Arbitrator or Admin channels.
