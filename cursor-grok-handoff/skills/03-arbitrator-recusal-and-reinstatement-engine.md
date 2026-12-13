---
name: arbitrator-recusal-and-reinstatement-engine
description: Complete 9-state bidirectional Arbitrator Recusal & Reinstatement workflow with replacement invitation handling, change-of-mind reinstatement, atomic PostgreSQL transactions, full audit timeline, and Admin Master Direct Override.
---

# Skill 03 — Bidirectional Arbitrator Recusal & Reinstatement Workflow Engine

This standalone workflow engine governs how tribunal conflicts of interest and last-minute arbitrator unavailability are handled with full transparency, auditability, and zero lost seats.

## 1. The 9 Canonical Workflow States (`RecusalWorkflowStatus`)
1. `Recusal Requested` — Arbitrator reviewed their schedule and clicked **Recuse** with a reason; queued for Admin decision.
2. `Recusal Declined by Admin` — Admin declined the recusal request; original arbitrator remains seated.
3. `Recused - Awaiting Replacement` — Admin accepted the recusal and vacated the seat; Admin must invite a substitute arbitrator.
4. `Replacement Invited` — Admin selected and invited a substitute arbitrator; waiting for the substitute arbitrator's response in their Arbitrator Portal.
5. `Replacement Accepted` — Substitute arbitrator accepted the invitation; automatically seated into `matchups` for that `seat_position`.
6. `Replacement Declined` — Substitute arbitrator declined; returned to Admin queue with reason so Admin can invite another substitute.
7. `Reinstatement Requested` — Original arbitrator **changed their mind** (conflict cleared / schedule opened up) and pressed **Request Reinstatement**, sending the workflow back to Admin for a fresh decision.
8. `Reinstated` — Admin approved reinstatement; original arbitrator is automatically restored to `matchups` for that `seat_position` (withdrawing any pending invitation or replacing the seated substitute with an audit log entry).
9. `Reinstatement Declined` — Admin declined reinstatement; workflow returns to `previous_status_before_reinstatement` (`Replacement Accepted`, `Replacement Invited`, or `Recused - Awaiting Replacement`).

## 2. Core User Flows & Responsibilities

### Arbitrator Portal (`ArbitratorPortal.tsx` & `Matchups.tsx`)
- **Initiate Recusal:** On any hearing where the arbitrator is seated (`presidingArbitratorId`, `coArbitrator1Id`, `coArbitrator2Id`, or `spareArbitrator1Id`), provide a **Recuse** button with mandatory reason input (IBA Guidelines conflict / alma mater / scheduling).
- **Change Mind → Request Reinstatement:** Whenever an arbitrator has an active recusal workflow (in `Recusal Requested`, `Recused - Awaiting Replacement`, `Replacement Invited`, or `Replacement Accepted`), display a clear **"Changed My Mind — Request Reinstatement"** button allowing them to submit a note sending the request back to Admin.
- **Incoming Replacement Invitations:** Display a prominent inbox section for any workflow where `invitedArbitratorId === currentArbitratorId && status === 'Replacement Invited'` with **Accept Assignment** (auto-seats them) and **Decline** (returns to Admin queue with note).

### Admin Portal (`MasterOverridesRecusals.tsx` & `AdminControlRail.tsx`)
- **Action-Required Queue Badge:** Live counter of all workflows in `Recusal Requested`, `Reinstatement Requested`, `Replacement Declined`, or `Recused - Awaiting Replacement`.
- **Conflict-Aware Substitute Picker:** When accepting a recusal or re-inviting after a decline, filter/highlight arbitrators who have NO declared university conflicts with either Claimant or Respondent and are not already seated on that matchup.
- **Reinstatement Decision:** Admin sees `originalArbitratorName`, `reinstatementNote`, and whether a replacement is currently invited or already seated, with clear **Approve Reinstatement (Restore Original Arbitrator)** and **Decline Reinstatement** controls.
- **Master Direct Override:** Allows an Admin to immediately recuse an arbitrator and either dispatch an invitation OR immediately seat a replacement in emergency hearing-day scenarios.

## 3. Immutable Audit Trail & Supabase PostgreSQL Implementation Notes
- Every state transition appends an immutable row to `recusal_audit_events` (`request_id, actor_user_id, actor_label, action, note, created_at`) — no `UPDATE` or `DELETE` policy allowed on audit rows.
- **Atomic PostgreSQL Transactions (RPC / Server Transaction):**
  - Execute seat mutations (`UPDATE matchups SET ...`) and `recusal_requests` state transitions inside a single PostgreSQL transaction (using `SELECT ... FOR UPDATE` row locking on `matchups` and `recusal_requests`) so two admins or a simultaneous reinstatement + replacement acceptance can never cause a double-seated race condition.
- **Notifications:**
  - Trigger **Resend** emails + **Supabase Realtime** in-app alerts to Admin on recusal/reinstatement submission, and to the invited substitute arbitrator upon invitation dispatch.
