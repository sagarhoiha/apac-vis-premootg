---
name: monochrome-legal-ux-and-role-simplicity
description: Design constitution and ergonomic UX standards for international arbitration & moot court web portals (pure white & dark ink editorial system, zero-pill discipline, radical role simplicity, and pinnable/floating Admin Control Rail).
---

# Skill 01 — Monochrome Legal Editorial UX & Role Simplicity

## 1. Visual & Typographic System
- **Palette:** Pure White `#FFFFFF` canvas (`bg-white`), Dark Ink `#0A0A0A` (`text-neutral-950` / `bg-neutral-950`) for primary typography, borders, and primary actions, restrained neutral greys (`neutral-50`, `neutral-200`, `neutral-300`, `neutral-600`) for surfaces and dividers, and restrained crimson (`red-50` / `red-300` / `red-900`) strictly for validation errors or critical alerts.
- **Typography Hierarchy:**
  - Institutional & document headings: Serif (`font-serif font-semibold`).
  - Body copy & forms: Clean neutral sans (`font-sans`).
  - Metadata, codes, timestamps, serials, statuses, table headers: Monospace uppercase (`font-mono text-[10px]–[11px] uppercase tracking-wider`).
- **Structural Discipline:**
  - Crisp rectangular borders (`border border-neutral-200`, `border-neutral-900`, `border-b-2 border-neutral-950`).
  - **Zero decorative bloat:** No pill badge clutter (`rounded-full` avoided on tags/buttons), no radiant neon gradients, no pulsing live dots, no floating glassmorphism cards, no `window.alert` or `window.open` popups.
  - **Zero third-party/unrelated competition branding:** Every label, letterhead, serial prefix, and copy block belongs exclusively to **AIAC Asia Pacific Vis Pre-Moot 2027** (and is editable via `SiteHeaderConfig`).

## 2. Radical Role Simplicity (Front-Line Portals)
Non-admin participants must never feel overwhelmed by tournament administration complexity:
- **University Team Portal (`TeamPortal.tsx`):**
  - Strictly scoped to the logged-in member's own university (team switcher locked when signed in as a real team member).
  - Clean 5-tab structure: `Schedule & Zoom`, `Official Documents & Payment`, `Team Roster & Access`, `Team SOP`, and `Certificates of Participation`.
  - Payment Proof upload visible exclusively to the Primary Contact (and Admins), keeping individual team members focused on schedule, docs, and certificates.
- **Arbitrator Portal (`ArbitratorPortal.tsx`):**
  - Focused on: assigned hearings + direct Zoom join details, 1-click Live Scoresheet launch, Arbitrator SOP, and a clear, guided Recusal / Reinstatement / Replacement Invitation panel.
- **Zoom Session Manager Portal (`ZoomManagerPortal.tsx`):**
  - Focused on: Master Zoom Room Pool, per-hearing link overrides, breakout room allocations, and live hearing room status toggles.

## 3. Ergonomic Pinnable / Resizable / Floating Admin Control Rail (`AdminControlRail.tsx`)
Admins require constant simultaneous access to operational utilities without blocking the main workspace:
- **Pinned by Default:** Opens pinned as a docked side rail (`mode: 'pinned'`, `dockSide: 'right'`, default width `380px`) so the main Admin workspace smoothly reflows beside it.
- **Full User Control:**
  - Switch dock side (`Left` ↔ `Right`).
  - Drag the edge resize handle (`280px`–`720px`) smoothly with pointer capture.
  - Detach to `floating` mode with a draggable title bar so the Admin can pan/move it anywhere over the viewport, or snap right back to `pinned`, or collapse to a clean reopen trigger.
  - Persist preferences (`mode`, `dockSide`, `width`, `floatingPos`, `activeModule`) in user preferences with a 1-click **Reset Position & Size** safeguard.
- **Embedded Rail Modules:** AI Tournament Assistant (powered server-side by xAI Grok), Compact Document Suite, and Master Overrides & Recusals Queue (with live pending badge count).
