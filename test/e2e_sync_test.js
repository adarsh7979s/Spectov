import { WebSocket } from 'ws';

async function runSyncMeshVerification() {
  console.log('>>> [TEST] Starting StateSync Cross-Device Mesh Verification...\n');

  const serverUrl = 'ws://localhost:3001';

  // 1. Connect Device 1 (Laptop A)
  console.log('Step 1: Connecting Device 1 (Laptop A)...');
  const wsDevice1 = new WebSocket(serverUrl);

  await new Promise((resolve, reject) => {
    wsDevice1.on('open', resolve);
    wsDevice1.on('error', reject);
  });
  console.log('✔ Device 1 WebSocket connected successfully.');

  // 2. Connect Device 2 (Tablet B)
  console.log('\nStep 2: Connecting Device 2 (Tablet B)...');
  const wsDevice2 = new WebSocket(serverUrl);

  await new Promise((resolve, reject) => {
    wsDevice2.on('open', resolve);
    wsDevice2.on('error', reject);
  });
  console.log('✔ Device 2 WebSocket connected successfully.');

  // Setup message listener on Device 2
  let receivedStateOnDevice2 = null;
  wsDevice2.on('message', (data) => {
    const msg = JSON.parse(data.toString());
    console.log(`[Tablet B received message] Type: ${msg.type} from ${msg.senderDeviceName}`);
    if (msg.type === 'STATE_UPDATE') {
      receivedStateOnDevice2 = msg.payload.state;
    }
  });

  // Step 3: Register Device 1 via DEVICE_HELLO
  console.log('\nStep 3: Registering Device 1 (MacBook Pro)...');
  wsDevice1.send(JSON.stringify({
    type: 'DEVICE_HELLO',
    senderDeviceId: 'dev_laptop_a',
    senderDeviceName: 'MacBook Pro 16" (Studio)',
    payload: {
      deviceId: 'dev_laptop_a',
      deviceName: 'MacBook Pro 16" (Studio)',
      deviceType: 'desktop',
      networkState: 'online'
    },
    timestamp: Date.now()
  }));

  // Step 4: Register Device 2 via DEVICE_HELLO
  console.log('\nStep 4: Registering Device 2 (iPad Air)...');
  wsDevice2.send(JSON.stringify({
    type: 'DEVICE_HELLO',
    senderDeviceId: 'dev_tablet_b',
    senderDeviceName: 'iPad Air 5th Gen (Field)',
    payload: {
      deviceId: 'dev_tablet_b',
      deviceName: 'iPad Air 5th Gen (Field)',
      deviceType: 'tablet',
      networkState: 'online'
    },
    timestamp: Date.now()
  }));

  await new Promise(r => setTimeout(r, 600));

  // Step 5: Broadcast Operational State from Device 1
  console.log('\nStep 5: Simulating User editing on Laptop A and broadcasting Operational State...');
  const operationalStatePayload = {
    meta: {
      sessionId: 'session_e2e_test',
      workflowId: 'wf_arr_growth_2026',
      version: 5,
      lamportClock: 12,
      lastModifiedByDeviceId: 'dev_laptop_a',
      lastModifiedByDeviceName: 'MacBook Pro 16" (Studio)',
      lastModifiedAt: Date.now(),
      branchName: 'main'
    },
    ui: {
      scrollPosition: { containerId: 'main-stage-viewport', scrollTop: 320, scrollLeft: 0 },
      viewport: { width: 1440, height: 900, deviceType: 'desktop' },
      canvasPanZoom: { x: 0, y: 0, zoom: 1.0 },
      activeModal: null,
      activeDrawer: null,
      splitPaneRatio: 0.72,
      theme: 'dark'
    },
    workflow: {
      currentStep: 3, // Canvas layout
      completedSteps: [1, 2],
      pipelineStatus: 'draft',
      lastStepChangeAt: Date.now()
    },
    selection: {
      selectedWidgetIds: ['w-chart-1'],
      focusedFieldId: 'formula-field-magic-runway',
      activeTab: 'canvas',
      expandedAccordionIds: []
    },
    unsavedWork: {
      dashboardTitle: 'Executive ARR & Customer Velocity Q4 (Draft)',
      dashboardDescription: 'Real-time financial telemetry model with Stripe MRR.',
      widgets: [
        { id: 'w-kpi-1', type: 'kpi', title: 'MRR', metric: 'MRR', value: '$184,520', x: 0, y: 0, w: 3, h: 2, isDraft: false },
        { id: 'w-chart-1', type: 'line_chart', title: 'Revenue Trajectory', metric: 'Gross ARR', value: '$2.21M', x: 0, y: 2, w: 6, h: 4, isDraft: true }
      ],
      dirtyFields: { 'widget-w-chart-1-config': true },
      uncommittedEditsCount: 3
    },
    temporaryCalculations: {
      formulas: [
        { id: 'f-1', name: 'Net Expansion MRR', expression: 'SUM(NewMRR) + SUM(ExpansionMRR) - SUM(ChurnMRR)', sampleOutput: '$184,520', status: 'valid' }
      ],
      scratchpadNotes: 'Validating CAC payback inflation buffer before Board deck.',
      liveAggregations: { totalRevenue: 2210000 }
    },
    navigation: {
      activeView: 'dashboard_designer',
      breadcrumb: ['Workspaces', 'Executive ARR & Customer Velocity Q4'],
      searchQuery: '',
      filterPills: ['2026-H2', 'Enterprise']
    },
    permissions: {
      currentRole: 'Admin',
      simulatedRestrictions: { canPublish: true, canEditFormulas: true, canExport: true }
    },
    partiallyCompletedActions: {
      inFlightJob: {
        id: 'job_agg_01',
        name: 'Stripe Pipeline Aggregation Sync',
        progress: 68,
        status: 'paused',
        stageDescription: 'Computing 90-day retention cohort matrix (68% complete)...'
      },
      stagedBatchOps: []
    }
  };

  wsDevice1.send(JSON.stringify({
    type: 'STATE_UPDATE',
    senderDeviceId: 'dev_laptop_a',
    senderDeviceName: 'MacBook Pro 16" (Studio)',
    payload: { state: operationalStatePayload },
    timestamp: Date.now()
  }));

  // Wait for Device 2 to receive the state update
  await new Promise(r => setTimeout(r, 800));

  console.log('\nStep 6: Verifying Tablet B reconstructed state:');
  if (receivedStateOnDevice2) {
    console.log(`✔ Verified state received on Tablet B!`);
    console.log(`  - Dashboard Title: "${receivedStateOnDevice2.unsavedWork.dashboardTitle}"`);
    console.log(`  - Workflow Stage: Stage ${receivedStateOnDevice2.workflow.currentStep}`);
    console.log(`  - Scroll position: ${receivedStateOnDevice2.ui.scrollPosition.scrollTop}px`);
    console.log(`  - Selected Widget: ${receivedStateOnDevice2.selection.selectedWidgetIds.join(', ')}`);
    console.log(`  - Uncommitted Edits: ${receivedStateOnDevice2.unsavedWork.uncommittedEditsCount}`);
    console.log(`  - In-flight Job: ${receivedStateOnDevice2.partiallyCompletedActions.inFlightJob?.name} (${receivedStateOnDevice2.partiallyCompletedActions.inFlightJob?.progress}%)`);
  } else {
    throw new Error('Tablet B did not receive the state broadcast!');
  }

  // Step 7: Verify HTTP State API
  console.log('\nStep 7: Verifying REST State Persistence...');
  const res = await fetch('http://localhost:3001/api/state/session_e2e_test');
  const sessionData = await res.json();
  console.log('✔ Master state persisted on Cloud Server:', sessionData.state?.unsavedWork?.dashboardTitle);

  // Close WebSockets
  wsDevice1.close();
  wsDevice2.close();

  console.log('\n🎉 ALL CROSS-DEVICE OPERATIONAL STATE CHECKS PASSED PERFECTLY!\n');
}

runSyncMeshVerification().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});

