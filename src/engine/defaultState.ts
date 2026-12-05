import type { OperationalState, CanvasWidget, MetricFormula, AutomationRule } from '../types/index.ts';

export const initialWidgets: CanvasWidget[] = [
  {
    id: 'w-kpi-1',
    type: 'kpi',
    title: 'Monthly Recurring Revenue',
    metric: 'MRR',
    formulaId: 'f-1',
    value: '$184,520',
    change: '+14.2% vs last mo',
    trend: 'up',
    x: 0,
    y: 0,
    w: 3,
    h: 2,
    color: '#6366f1'
  },
  {
    id: 'w-kpi-2',
    type: 'kpi',
    title: 'Net Retention Rate',
    metric: 'NRR',
    formulaId: 'f-2',
    value: '118.4%',
    change: '+2.1% target',
    trend: 'up',
    x: 3,
    y: 0,
    w: 3,
    h: 2,
    color: '#10b981'
  },
  {
    id: 'w-chart-1',
    type: 'line_chart',
    title: 'Revenue Trajectory & Forecast',
    metric: 'Gross ARR',
    value: '$2.21M ARR',
    change: 'On track for Q4',
    trend: 'up',
    x: 0,
    y: 2,
    w: 6,
    h: 4,
    color: '#8b5cf6',
    isDraft: true // Marked as unsaved draft edit
  },
  {
    id: 'w-chart-2',
    type: 'bar_chart',
    title: 'Acquisition Channels',
    metric: 'Conversions',
    value: '14,820 signups',
    change: 'Paid Social +38%',
    trend: 'up',
    x: 6,
    y: 0,
    w: 6,
    h: 3,
    color: '#3b82f6'
  },
  {
    id: 'w-donut-1',
    type: 'donut',
    title: 'Customer Tier Distribution',
    metric: 'Enterprise vs Pro',
    value: '68% Enterprise',
    change: 'Upsell +12%',
    trend: 'up',
    x: 6,
    y: 3,
    w: 6,
    h: 3,
    color: '#ec4899',
    isDraft: false
  }
];

export const initialFormulas: MetricFormula[] = [
  {
    id: 'f-1',
    name: 'Net Expansion MRR',
    expression: 'SUM(NewMRR) + SUM(ExpansionMRR) - SUM(ChurnMRR)',
    sampleOutput: '$184,520',
    status: 'valid'
  },
  {
    id: 'f-2',
    name: 'Magic Runway Ratio',
    expression: 'CashReserves / (GrossBurnRate * 1.08)',
    sampleOutput: '28.4 Months',
    status: 'valid',
    isDirty: true // dirty unsaved calculation
  },
  {
    id: 'f-3',
    name: 'Customer Acquisition Payback',
    expression: 'AverageCAC / (ARPU * GrossMarginPct)',
    sampleOutput: '7.2 Months',
    status: 'valid'
  }
];

export const initialAutomations: AutomationRule[] = [
  {
    id: 'rule-1',
    name: 'High Churn Alert Threshold',
    triggerMetric: 'Churn Rate',
    condition: '>',
    threshold: 2.5,
    action: 'slack',
    recipient: '#growth-executives',
    enabled: true
  },
  {
    id: 'rule-2',
    name: 'ARR Milestone Notification',
    triggerMetric: 'Gross ARR',
    condition: '>',
    threshold: 2500000,
    action: 'email',
    recipient: 'cfo@pulseanalytics.io',
    enabled: true
  }
];

export const createDefaultState = (deviceId: string, deviceName: string): OperationalState => ({
  meta: {
    sessionId: 'session_prod_' + Math.random().toString(36).substring(2, 8),
    workflowId: 'wf_arr_growth_2026',
    version: 1,
    lamportClock: 1,
    lastModifiedByDeviceId: deviceId,
    lastModifiedByDeviceName: deviceName,
    lastModifiedAt: Date.now(),
    branchName: 'main'
  },
  ui: {
    scrollPosition: { containerId: 'main-stage-viewport', scrollTop: 140, scrollLeft: 0 },
    viewport: { width: 1440, height: 900, deviceType: 'desktop' },
    canvasPanZoom: { x: 0, y: 0, zoom: 1.0 },
    activeModal: null,
    activeDrawer: null,
    splitPaneRatio: 0.72,
    theme: 'dark'
  },
  workflow: {
    currentStep: 3, // Starts at Stage 3: Visual Canvas Studio!
    completedSteps: [1, 2],
    pipelineStatus: 'draft',
    lastStepChangeAt: Date.now() - 1000 * 60 * 4
  },
  selection: {
    selectedWidgetIds: ['w-chart-1'], // Chart 1 selected in canvas
    focusedFieldId: 'formula-field-magic-runway',
    activeTab: 'canvas',
    expandedAccordionIds: ['acc-metric-props', 'acc-style']
  },
  unsavedWork: {
    dashboardTitle: 'Executive ARR & Customer Velocity Q4',
    dashboardDescription: 'Real-time financial telemetry model combining Stripe MRR, Hubspot pipeline, and customer health scores.',
    widgets: initialWidgets,
    dirtyFields: {
      dashboardTitle: true,
      'widget-w-chart-1-config': true,
      'formula-magic-runway': true
    },
    uncommittedEditsCount: 4
  },
  temporaryCalculations: {
    formulas: initialFormulas,
    scratchpadNotes: '// Staged calculation scratchpad:\n// Validating runway with +12% inflation buffer\n// Need to verify churn cohort before deploying to Board deck.',
    liveAggregations: {
      totalRevenue: 2210000,
      activeSubscribers: 3420,
      avgLTV: 4890
    }
  },
  navigation: {
    activeView: 'dashboard_designer',
    breadcrumb: ['Workspaces', 'Global Growth', 'Executive ARR & Customer Velocity Q4'],
    searchQuery: '',
    filterPills: ['2026-H2', 'Enterprise', 'US-East']
  },
  permissions: {
    currentRole: 'Admin',
    simulatedRestrictions: {
      canPublish: true,
      canEditFormulas: true,
      canExport: true
    }
  },
  partiallyCompletedActions: {
    inFlightJob: {
      id: 'job_agg_01',
      name: 'Stripe Pipeline Aggregation Sync',
      progress: 68,
      status: 'paused',
      stageDescription: 'Computing 90-day retention cohort matrix (68% complete)...'
    },
    stagedBatchOps: [
      { id: 'op-1', op: 'add_filter', target: 'Enterprise Accounts', timestamp: Date.now() - 120000 },
      { id: 'op-2', op: 'reorder_kpis', target: 'MRR -> NRR', timestamp: Date.now() - 60000 }
    ]
  },
  automations: initialAutomations
});

