# StateSync Web: Websites That Resume Themselves
**Problem Statement: SNH-WD-01**

> *Modern web applications lose context whenever users change devices, lose connectivity, close browsers, switch tabs, encounter crashes, or return after several days. StateSync Web reconstructs a user's exact working operational state rather than simply restoring saved data.*

---

## 🌟 Key Capabilities & Innovations

StateSync Web addresses the 6 core operational challenge dimensions:

```
+--------------------------------------------------------------------------------------------------------+
|                                        STATESYNC WEB ARCHITECTURE                                      |
+--------------------------------------------------------------------------------------------------------+
|                                                                                                        |
|  [ LAYER 1: OPERATIONAL TELEMETRY ]                                                                    |
|    - Micro-diff state tracker (Lamport Timestamps & Vector Clocks)                                     |
|    - Captures UI scroll positions, active component selection, dirty forms, in-flight background jobs |
|    - Live in-memory computation scratchpad & temporary aggregate formulas                              |
|                                                                                                        |
|  [ LAYER 2: CRASH-PROOF HYDRATION (IndexedDB + LocalStorage WAL) ]                                     |
|    - Synchronous Write-Ahead-Log (WAL) on beforeunload and visibilitychange                            |
|    - IndexedDB snapshot persistence prevents loss even during hard browser crashes                     |
|                                                                                                        |
|  [ LAYER 3: REAL-TIME CROSS-DEVICE SYNC MESH ]                                                         |
|    - Dual Transport: WebSockets (Cloud Server) + BroadcastChannel (Zero-latency local multi-tab)       |
|    - Network conditions: Online, Offline, Slow 3G (1200ms latency), Flaky (packet drops)               |
|                                                                                                        |
|  [ LAYER 4: 3-WAY CRDT MERGE & CONFLICT RESOLUTION ]                                                   |
|    - Automatic merge for non-conflicting divergent mutations (ancestor vs local vs remote)             |
|    - Interactive 3-way visual diff dialog: Keep Local, Keep Remote, Auto-Merge, Fork as Branch        |
|                                                                                                        |
|  [ LAYER 5: NATURAL LANGUAGE CONTEXT RECONSTRUCTION ]                                                 |
|    - Synthesizes exact operational context:                                                            |
|      "You were editing this dashboard, at this exact workflow stage, with these unsaved changes."      |
|    - Smooth animated viewport scroll restoration and component focus highlighting                      |
|                                                                                                        |
|  [ LAYER 6: TIME-TRAVEL EVENT SOURCING ]                                                               |
|    - Checkpoint timeline scrubber: inspect or rollback to any operational state in history            |
|                                                                                                        |
+--------------------------------------------------------------------------------------------------------+
```

---

## 🚀 The Reference Implementation: Cloud Analytics Studio

To make the operational state reconstruction vivid and tangible, StateSync Web features a **5-Stage Analytics & Dashboard Builder**:

1. **Stage 1: Data Modeling & Schema Connections**
   - Active database tables (Stripe, HubSpot, User Activity), column mappings, and live SQL staging filters.
2. **Stage 2: Temporary Calculations & Live Scratchpad**
   - In-memory calculation formulas (e.g. `SUM(MRR) * 12`, `Runway Ratio`).
   - Dynamic formula evaluation engine.
   - Real-time synchronized scratchpad notes for uncommitted hypotheses.
3. **Stage 3: Visual Canvas Studio & Layout**
   - Draggable & configurable canvas widgets: KPI metric cards, line trend charts, bar graphs, donuts.
   - Component selection tracking (`selection.selectedWidgetIds`).
   - Property Inspector sidebar with live dirty state tags.
   - Viewport scroll position tracking (`ui.scrollPosition.scrollTop`).
4. **Stage 4: Operational Automations & Alert Routing**
   - Real-time metric threshold triggers and notification dispatch rules (Slack, Email, Webhooks).
5. **Stage 5: Review, Security & Deployment**
   - Partially completed actions demonstration: in-flight background pipeline (`Stripe Aggregation Sync - 68%`) with Pause / Resume capabilities.
   - Multi-role security permissions (Admin, Analyst, Viewer).
   - Commit & Deploy button with celebratory visual confirmation.

---

## 💻 Built-In Testing & Verification Tools

### 1. Dual-Device Live Simulator
- Click **"Dual-Device Simulator"** in the top navigation bar.
- Shows **Laptop A (MacBook Pro)** and **Tablet B (iPad Pro)** side-by-side on a single screen.
- Independent network disconnect switches: simulate Laptop A going offline, editing locally, editing on Tablet B, and reconnecting to watch 3-way conflict resolution live!

### 2. Chaos Monkey Stress Testing Suite
Access the **Chaos Monkey** dropdown in the header to trigger:
- **Simulate Browser Crash**: Hard page reload to test crash-proof WAL hydration.
- **Inject Concurrent Conflict**: Triggers divergent edits across simulated devices and launches the 3-Way Merge Conflict Resolver.
- **Simulate Device Handoff**: Generates cross-device handoff banner with exact context synthesis.
- **Simulate Return After 4 Days**: Tests deep multi-day stale operational recovery.

### 3. Cross-Device QR Code & Pairing PIN
- Click the **QR Code** icon in the header.
- Scan with your phone or tablet camera, or open on a second computer on the local network (`http://<LAN-IP>:5173`).
- Both devices connect via WebSocket and replicate operational state in real time!

### 4. Operational State Telemetry Inspector
- Click the **Terminal** icon to open the deep JSON state drawer.
- Inspect Lamport clocks, version counters, uncommitted edit counts, and raw state structures.

---

## 🛠️ Quickstart & Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Run backend WebSocket server + Vite frontend concurrently
npm run dev:all

# App will be live at:
# Frontend: http://localhost:5173
# Backend:  http://localhost:3001 & ws://localhost:3001
```

---

## 📐 State Model Specification

The complete operational state captures:
- `meta`: `sessionId`, `workflowId`, `version`, `lamportClock`, `lastModifiedByDeviceId`, `lastModifiedByDeviceName`, `lastModifiedAt`, `branchName`
- `ui`: `scrollPosition`, `viewport`, `canvasPanZoom`, `activeModal`, `activeDrawer`, `theme`
- `workflow`: `currentStep` (1-5), `completedSteps`, `pipelineStatus`, `lastStepChangeAt`
- `selection`: `selectedWidgetIds`, `focusedFieldId`, `activeTab`
- `unsavedWork`: `dashboardTitle`, `dashboardDescription`, `widgets`, `dirtyFields`, `uncommittedEditsCount`
- `temporaryCalculations`: `formulas`, `scratchpadNotes`, `liveAggregations`
- `navigation`: `activeView`, `breadcrumb`, `filterPills`, `searchQuery`
- `permissions`: `currentRole` ('Admin' | 'Analyst' | 'Viewer'), `simulatedRestrictions`
- `partiallyCompletedActions`: `inFlightJob` (progress %, status, stageDescription), `stagedBatchOps`
