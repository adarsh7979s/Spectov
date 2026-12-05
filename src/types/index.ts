// ==========================================
// StateSync Web - Operational State Types
// ==========================================

export type DeviceType = 'desktop' | 'tablet' | 'mobile';
export type NetworkState = 'online' | 'offline' | 'slow3g' | 'flaky';
export type RoleType = 'Admin' | 'Analyst' | 'Viewer';

export interface DeviceInfo {
  deviceId: string;
  deviceName: string;
  deviceType: DeviceType;
  browser: string;
  os: string;
  ip?: string;
  lastActive: number;
  isCurrentDevice: boolean;
  networkState: NetworkState;
}

export interface CanvasWidget {
  id: string;
  type: 'kpi' | 'line_chart' | 'bar_chart' | 'donut' | 'table';
  title: string;
  metric: string;
  formulaId?: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  isDraft?: boolean; // unsaved modification indicator
  lastModifiedBy?: string;
}

export interface MetricFormula {
  id: string;
  name: string;
  expression: string;
  sampleOutput: number | string;
  status: 'valid' | 'calculating' | 'error';
  isDirty?: boolean;
}

export interface AutomationRule {
  id: string;
  name: string;
  triggerMetric: string;
  condition: '>' | '<' | '=' | 'change_percent';
  threshold: number;
  action: 'email' | 'slack' | 'webhook';
  recipient: string;
  enabled: boolean;
}

export interface DataSourceTable {
  id: string;
  name: string;
  recordCount: number;
  selectedColumns: string[];
  lastSync: string;
}

// Complete Operational State Object
export interface OperationalState {
  meta: {
    sessionId: string;
    workflowId: string;
    version: number;
    lamportClock: number;
    lastModifiedByDeviceId: string;
    lastModifiedByDeviceName: string;
    lastModifiedAt: number;
    serverTimestamp?: number;
    branchName: string;
  };
  ui: {
    scrollPosition: { containerId: string; scrollTop: number; scrollLeft: number };
    viewport: { width: number; height: number; deviceType: DeviceType };
    canvasPanZoom: { x: number; y: number; zoom: number };
    activeModal: string | null;
    activeDrawer: string | null;
    splitPaneRatio: number;
    theme: 'dark' | 'light';
  };
  workflow: {
    currentStep: number; // 1 to 5
    completedSteps: number[];
    pipelineStatus: 'draft' | 'running_preview' | 'paused' | 'ready';
    lastStepChangeAt: number;
  };
  selection: {
    selectedWidgetIds: string[];
    focusedFieldId: string | null;
    activeTab: string;
    expandedAccordionIds: string[];
  };
  unsavedWork: {
    dashboardTitle: string;
    dashboardDescription: string;
    widgets: CanvasWidget[];
    dirtyFields: Record<string, boolean>;
    uncommittedEditsCount: number;
  };
  temporaryCalculations: {
    formulas: MetricFormula[];
    scratchpadNotes: string;
    liveAggregations: Record<string, number>;
  };
  navigation: {
    activeView: 'dashboard_designer' | 'data_preview' | 'audit_log';
    breadcrumb: string[];
    searchQuery: string;
    filterPills: string[];
  };
  permissions: {
    currentRole: RoleType;
    simulatedRestrictions: {
      canPublish: boolean;
      canEditFormulas: boolean;
      canExport: boolean;
    };
  };
  partiallyCompletedActions: {
    inFlightJob: {
      id: string;
      name: string;
      progress: number; // 0 to 100
      status: 'idle' | 'running' | 'paused' | 'completed';
      stageDescription: string;
    } | null;
    stagedBatchOps: Array<{
      id: string;
      op: string;
      target: string;
      timestamp: number;
    }>;
  };
  automations?: AutomationRule[];
}

export interface OperationalDelta {
  id: string;
  sessionId: string;
  deviceId: string;
  deviceName: string;
  timestamp: number;
  lamportClock: number;
  path: string; // e.g. "unsavedWork.dashboardTitle"
  prevValue: any;
  nextValue: any;
  description: string;
}

export interface StateConflict {
  id: string;
  path: string;
  fieldLabel: string;
  baseValue: any;
  localValue: any;
  remoteValue: any;
  localPayload?: any;
  remotePayload?: any;
  localDevice: { id: string; name: string; timestamp: number };
  remoteDevice: { id: string; name: string; timestamp: number };
  resolution?: 'keep_local' | 'keep_remote' | 'merge' | 'fork';
}

export interface HandoffSnapshot {
  state: OperationalState;
  device: DeviceInfo;
  contextSummary: string;
  timestamp: number;
  offlineChangesCount: number;
}

