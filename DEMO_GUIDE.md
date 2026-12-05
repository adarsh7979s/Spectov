# StateSync Web — 2-Minute Demo & Presentation Script
**Challenge Code: SNH-WD-01**

Use this step-by-step walkthrough for live hackathon judging, demo recording, or presentation. It covers all 6 evaluation criteria in under 2 minutes.

---

## ⏱️ Step-by-Step Presentation Script

### 1. The Hook (15 seconds)
> *"Modern web apps lose everything when a user changes devices, drops connection, or closes a tab: scroll position, unsaved drafts, temporary calculations, and workflow steps. StateSync Web solves this by reconstructing a user's exact operational state rather than simply restoring saved data."*

### 2. State Capture & In-Flight Work (30 seconds)
- Open [http://localhost:5173/](http://localhost:5173/).
- Point to the **5-Stage Pipeline Stepper**:
  - Show that we are currently at **Stage 3: Visual Canvas Studio**.
  - Point to the canvas: note the **draft widgets** (`Revenue Trajectory`), the uncommitted title, and the selected component.
  - Click on **Stage 2: Calculation Scratchpad**: show the in-memory formulas (`Magic Runway Ratio` with dynamic evaluation) and live scratchpad notes.
  - Explain: *"None of this is saved in a database yet. This is live, working, operational state."*

### 3. The Cross-Device Handoff & Dual-Device Demo (40 seconds)
- Click the **"Dual-Device Simulator"** button in the top navigation bar.
- Point to the two frames:
  - **Left Frame**: Device 1 (Laptop A — MacBook Pro)
  - **Right Frame**: Device 2 (Tablet B — iPad Pro)
- Point to Tablet B: highlight the exact prompt requirement reconstructed in natural language:
  > **“You were editing this dashboard, at this exact workflow stage, with these unsaved changes.”**
- Click **"Advance Stage on Tablet"** or edit a title on Tablet B: show how Laptop A reacts instantly over the real-time mesh!

### 4. Offline Severance & 3-Way Conflict Resolution (30 seconds)
- On **Laptop A**, click the network badge to switch to **Offline**.
- Edit the title on Laptop A to *"Executive ARR Review 2026"*.
- Notice the badge changes to **Offline Queue**.
- On **Tablet B**, type a different title: *"Global Enterprise Acceleration"*.
- On Laptop A, click **Reconnect**:
- **BAM!** The **3-Way Conflict Resolution Modal** pops up:
  - Show the side-by-side diff: Base Ancestor vs Laptop A vs Tablet B.
  - Show the resolution choices: *Keep Local*, *Accept Remote*, *Smart CRDT Auto-Merge*, and *Fork as Alternate Branch*.
  - Click **Smart Auto-Merge** or **Keep Remote**.

### 5. Crash Resilience & Time Machine (15 seconds)
- Open the **Chaos Monkey** menu in the top right.
- Click **"Simulate Browser Crash"**:
  - The browser abruptly reloads.
  - The app immediately hydrates from the crash-proof Write-Ahead-Log (WAL) — every unsaved draft widget, formula, and scroll position is preserved!
- Click the **History (Time Machine)** icon in the header to show the complete event-sourcing checkpoint timeline.

---

## 🏆 Checklist for Submission / Q&A

1. **Is the server running?**
   - Yes: `http://localhost:5173` (Frontend) and `http://localhost:3001` (WebSocket + REST server).
2. **Can judges test with their own phones?**
   - Yes: click the **QR Code** icon in the header to pair any mobile device on the local network.
3. **Are automated tests passing?**
   - Run `npm test` (`node test/conflict_resolver_test.js` — CRDT 3-way merge, formula engine & portable link tests)
   - Run `node test/e2e_sync_test.js` (WebSocket mesh & REST persistence test; start server first via `npm run server` or `npm run dev:all`)

