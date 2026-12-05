# StateSync Web: Websites That Resume Themselves

**SpectoV National Hackathon 2026 (`SNH'26`) • Track: Web Development • Challenge ID: `SNH-WD-01`**

> *Modern web applications lose context whenever users change devices, lose connectivity, close browsers, switch tabs, encounter crashes, or return after several days. **StateSync Web** captures, synchronizes, and reconstructs a user's exact **operational working state**—rather than simply reloading saved database rows.*

---

## 🎯 Problem & Core Innovation

Traditional web apps only persist committed records. When interrupted, users lose ephemeral working context: scroll position, zoom level, selected components, uncommitted drafts, temporary scratchpad calculations, active filters/search, permissions, and partially completed background jobs.

StateSync Web introduces a **6-layer operational continuity runtime**, demonstrated through a **5-Stage Cloud Analytics Studio**:

| Problem Scenario | How StateSync Web Solves It | Implementation |
|---|---|---|
| **Change Devices** | WebSocket session relay + QR pairing + portable **Magic Resume Links** (`#resume=...`) work even in clean Incognito tabs | [`src/engine/syncMesh.ts`](src/engine/syncMesh.ts), [`src/engine/portableState.ts`](src/engine/portableState.ts) |
| **Lose Connectivity** | `offline` / `slow3g` / `flaky` transport handling with IndexedDB mutation outbox + automatic flush & 3-way merge on reconnect | [`src/engine/persistence.ts`](src/engine/persistence.ts), [`src/engine/conflictResolver.ts`](src/engine/conflictResolver.ts) |
| **Close Browsers / Tabs** | Zero-latency `BroadcastChannel` tab sync + synchronous `localStorage` Write-Ahead Log (WAL) + IndexedDB snapshots | [`src/engine/persistence.ts`](src/engine/persistence.ts) |
| **Encounter Crashes** | `beforeunload` / `pagehide` / `visibilitychange` crash guards + persisted `TimeMachine` checkpoints + animated **Resurrection Replay HUD** | [`src/components/ResurrectionSpotlight.tsx`](src/components/ResurrectionSpotlight.tsx), [`src/engine/timeMachine.ts`](src/engine/timeMachine.ts) |
| **Return After Days** | Timestamp-aware hydration detects `>= 24h` elapsed gaps and synthesizes a natural-language context briefing | [`src/engine/StateContext.tsx`](src/engine/StateContext.tsx), [`src/engine/capture.ts`](src/engine/capture.ts) |

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend Client (React 19 + TypeScript + Vite)"]
        UI["5-Stage Studio UI & Dual-Device Simulator"]
        CTX["StateContext + Safe Formula Engine"]
        WAL["Dual-Layer Persistence\n(LocalStorage WAL + IndexedDB Outbox)"]
        CRDT["3-Way ConflictResolver\n(Base vs Local vs Remote)"]
        TM["TimeMachine\n(Persisted Event Checkpoints)"]
        UI <--> CTX
        CTX --> WAL
        CTX --> CRDT
        CTX --> TM
    end

    BC["BroadcastChannel API\n(Instant Multi-Tab Sync)"]
    LINK["Magic Resume URL\n(?session=...#resume=...)"]

    subgraph Server["Backend Relay (Node.js + Express 5 + ws)"]
        WS["WebSocket Hub (:3001)"]
        REST["REST API\n/api/state/:sessionId"]
        STORE["Session Master & Device Maps"]
        WS --> STORE
        REST --> STORE
    end

    CTX <--> BC
    CTX --> LINK
    CTX <-->|"DEVICE_HELLO / STATE_UPDATE"| WS
    LINK -.->|"Zero-Setup Incognito Resume"| CTX
```

### Operational State Schema (`9` Tracked Slices)
Defined in [`src/types/index.ts`](src/types/index.ts):
1. **`meta`**: `sessionId`, `workflowId`, `version`, `lamportClock`, `lastModifiedByDeviceId/Name`, `lastModifiedAt`, `branchName`
2. **`ui`**: `scrollPosition`, `viewport`, `canvasPanZoom` (`zoom`), `splitPaneRatio`, `theme`
3. **`workflow`**: `currentStep` (`1–5`), `completedSteps`, `pipelineStatus`
4. **`selection`**: `selectedWidgetIds`, `focusedFieldId`, `activeTab`, `expandedAccordionIds`
5. **`unsavedWork`**: `dashboardTitle`, `dashboardDescription`, draft `widgets`, `dirtyFields`, `uncommittedEditsCount`
6. **`temporaryCalculations`**: `formulas`, `scratchpadNotes`, `liveAggregations`
7. **`navigation`**: `activeView` (`dashboard_designer` | `data_preview` | `audit_log`), `breadcrumb`, `searchQuery`, `filterPills`
8. **`permissions`**: `currentRole` (`Admin` | `Analyst` | `Viewer`), enforced restrictions (`canPublish`, `canEditFormulas`, `canExport`)
9. **`partiallyCompletedActions`**: resumable `inFlightJob` (`progress %`, `status`, `stageDescription`) & `stagedBatchOps`
10. **`automations`**: persisted Stage 4 alert rules synced across devices and conflicts

---

## ✨ Reference Application & Built-In Evaluation Tools

### 5-Stage Cloud Analytics Studio
1. **Stage 1 — Data Connect** ([`Stage1DataConnect.tsx`](src/components/stages/Stage1DataConnect.tsx)): Synced filter pills dynamically update the live SQL staging query.
2. **Stage 2 — Metrics & Calculation Scratchpad** ([`Stage2MetricsScratchpad.tsx`](src/components/stages/Stage2MetricsScratchpad.tsx)): Safe recursive-descent formula evaluator (`SUM`, `AVG`, `MIN`, `MAX`, `ROUND`, zero `eval()`) using Stage 1 variables (`NewMRR`, `ExpansionMRR`, `ChurnMRR`, `CashReserves`, `GrossBurnRate`, etc.) that **live-updates bound Stage 3 KPI cards**, plus keystroke-synced scratchpad notes.
3. **Stage 3 — Visual Canvas Studio** ([`Stage3CanvasStudio.tsx`](src/components/stages/Stage3CanvasStudio.tsx)): Draft KPI/chart widgets, component inspector, synced search filter, canvas zoom, and smooth scroll + focus restoration.
4. **Stage 4 — Automations** ([`Stage4Automations.tsx`](src/components/stages/Stage4Automations.tsx)): Persistent threshold alert rules synced via `OperationalState`.
5. **Stage 5 — Review, RBAC & Deploy** ([`Stage5ReviewDeploy.tsx`](src/components/stages/Stage5ReviewDeploy.tsx)): Role switcher (`Admin`, `Analyst`, `Viewer`) enforcing permissions across Stage 2, Stage 5, and telemetry export, plus a **live resumable background pipeline** (`68% → 100%`) that survives browser crashes at any percentage.

### Evaluator & Stress-Testing Suite
* **Dual-Device Simulator** ([`DualDeviceSimulator.tsx`](src/components/DualDeviceSimulator.tsx)): Side-by-side **Laptop A** and **Tablet B** frames with independent offline/online switches and real 3-way CRDT conflict triggering on reconnect.
* **Magic Resume Link & QR Modal** ([`DeviceHandoffModal.tsx`](src/components/DeviceHandoffModal.tsx)): One-click **Magic Link** in the header and QR code modal encoding the full operational state into a portable URL.
* **Resurrection Replay HUD** ([`ResurrectionSpotlight.tsx`](src/components/ResurrectionSpotlight.tsx)): Displays recovery latency (ms), payload size (KB), and animates the 4-step reconstruction sequence.
* **Chaos Monkey Menu** ([`Header.tsx`](src/components/Header.tsx)): Inject **Browser Crash**, **Concurrent Edit Conflict**, **Cross-Device Handoff**, or **Return After 4 Days** on demand.
* **Time Machine & Telemetry Inspector** ([`TimeMachineModal.tsx`](src/components/TimeMachineModal.tsx), [`StateInspectorDrawer.tsx`](src/components/StateInspectorDrawer.tsx)): Browse/rollback persisted checkpoints and inspect or export live JSON state.

---

## 📁 Project Structure

```text
Spectov/
├── server/
│   └── server.js                  # Express 5 REST + ws WebSocket session/device relay
├── src/
│   ├── engine/
│   │   ├── StateContext.tsx       # Pure React state orchestration, job ticker & recovery hooks
│   │   ├── capture.ts             # Natural-language context synthesizer & immutable path updates
│   │   ├── conflictResolver.ts    # 3-way CRDT merge (titles, stages, widgets, formulas, notes)
│   │   ├── defaultState.ts        # Initial 9-slice OperationalState & Stage 4 rules
│   │   ├── formulaEngine.ts       # Safe recursive-descent math/aggregate formula parser
│   │   ├── persistence.ts         # Synchronous LocalStorage WAL + IndexedDB snapshots & outbox
│   │   ├── portableState.ts       # URL-safe Base64 Magic Resume Link encoder/decoder
│   │   ├── syncMesh.ts            # WebSocket + BroadcastChannel + network condition simulator
│   │   └── timeMachine.ts         # Persisted event-sourcing checkpoint ring buffer
│   ├── components/
│   │   ├── stages/                # Stage 1–5 operational views
│   │   ├── ConflictModal.tsx      # Interactive 3-way visual diff & branch fork resolver
│   │   ├── DeviceHandoffModal.tsx # QR code & Magic Resume URL pairing modal
│   │   ├── DualDeviceSimulator.tsx# Side-by-side Laptop A / Tablet B offline divergence demo
│   │   ├── Header.tsx             # Device identity, network simulator, Magic Link & Chaos Monkey
│   │   ├── ResurrectionSpotlight.tsx # Continuity telemetry HUD & animated replay overlay
│   │   ├── ResumeHandoffBanner.tsx# Natural-language context reconstruction prompt
│   │   ├── StateInspectorDrawer.tsx # Live JSON telemetry & Lamport clock viewer
│   │   ├── TimeMachineModal.tsx   # Checkpoint timeline & 1-click rollback
│   │   └── WorkflowStepper.tsx    # 5-stage stepper + synced breadcrumbs, view tabs & search
│   └── types/index.ts             # Complete TypeScript operational state contracts
├── test/
│   ├── conflict_resolver_test.js  # Unit tests: 3-way merge, formula parser & portable links
│   └── e2e_sync_test.js           # E2E WebSocket relay & REST persistence verification
└── DEMO_GUIDE.md                  # 2-minute live presentation & judging script
```

---

## 🚀 Quickstart

### Prerequisites
* **Node.js** `v20+` (verified on `v24.13.0`) and **npm**

### Install & Run
```bash
# 1. Install dependencies
npm install

# 2. Start both the WebSocket/REST server (:3001) and Vite frontend (:5173)
npm run dev:all
```

* **Frontend Studio:** `http://localhost:5173` (or `http://<LAN-IP>:5173` from a phone/tablet on the same Wi-Fi)
* **Backend WS & REST:** `http://localhost:3001` / `ws://localhost:3001`

---

## 🧪 2-Minute Evaluator Walkthrough

1. **Live Formula → Canvas Reactivity + Magic Resume Link**
   * Open Stage 2 (**Calculation Scratchpad**), edit a formula (e.g., `SUM(NewMRR, ExpansionMRR) - ChurnMRR`), and notice the bound KPI card on Stage 3 update live.
   * Click **Magic Link** in the top header, open a fresh **Incognito** window, and paste the URL—the exact workflow stage, edits, scroll position, and **Resurrection Replay HUD** restore immediately.
2. **Offline Divergence & 3-Way Conflict Resolution**
   * Click **Dual-Device Simulator** in the header.
   * Switch **Tablet B** to **Offline**, edit Laptop A's title and Tablet B's title differently, then click **Reconnect** on Tablet B to trigger the 3-way **Conflict Resolution Modal** (*Keep Local*, *Accept Remote*, *Smart Auto-Merge*, or *Fork Branch*).
3. **Crash Mid-Pipeline & Time Machine Recovery**
   * Go to **Stage 5: Review & Deploy**, click **Resume Pipeline** (`68%` → watch it tick upward), then open **Chaos Monkey → Simulate Browser Crash**.
   * After reload, the app hydrates directly back into Stage 5 at the exact progress percentage with full **Time Machine** history preserved.

---

## ✅ Verification & Tests

```bash
# Lint static checks (oxlint)
npm run lint

# Type-check & production Vite build
npm run build

# Unit tests: 3-way CRDT merge, widget conflict resolution, formula engine & Magic Links
npm test

# End-to-end WebSocket sync mesh + REST persistence test (requires server running on :3001)
node test/e2e_sync_test.js
```

---

## 🛠️ Tech Stack

* **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS, Lucide React, QRCode, Canvas Confetti
* **Backend:** Node.js, Express 5, `ws` (WebSockets), CORS
* **Browser APIs & Storage:** `IndexedDB` (`StateSyncDB_v1`), `localStorage` WAL, `BroadcastChannel` API, `URL Hash` portable state encoding
* **Tooling:** `oxlint`, `tsc`, `concurrently`
