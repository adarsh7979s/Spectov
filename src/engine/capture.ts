// ========================================================
// State Capture & Context Synthesis Engine
// ========================================================
import { OperationalState, OperationalDelta } from '../types';

export const STEP_NAMES: Record<number, string> = {
  1: 'Data Modeling & Connections',
  2: 'Metrics & Calculation Scratchpad',
  3: 'Visual Studio & Canvas Layout',
  4: 'Automations & Alerts',
  5: 'Review, Security & Deployment'
};

/**
 * Natural Language Operational State Synthesizer
 * Solves: "You were editing this dashboard, at this exact workflow stage, with these unsaved changes."
 */
export function generateNaturalLanguageContext(
  state: OperationalState,
  fromDeviceName?: string
): {
  headline: string;
  subheadline: string;
  details: string[];
  bulletCount: number;
} {
  const stepName = STEP_NAMES[state.workflow.currentStep] || `Step ${state.workflow.currentStep}`;
  const device = fromDeviceName || state.meta.lastModifiedByDeviceName || 'your other device';
  const unsavedCount = state.unsavedWork.uncommittedEditsCount;
  const draftWidgets = state.unsavedWork.widgets.filter(w => w.isDraft).length;
  const dirtyFormulas = state.temporaryCalculations.formulas.filter(f => f.isDirty).length;

  const headline = `You were designing "${state.unsavedWork.dashboardTitle}" on ${device}`;
  const subheadline = `Working at Stage ${state.workflow.currentStep}: ${stepName} with ${unsavedCount} unsaved modifications.`;

  const details: string[] = [];

  // Stage details
  details.push(`Current Workflow: Stage ${state.workflow.currentStep} (${stepName})`);

  // Unsaved widget / canvas changes
  if (draftWidgets > 0) {
    details.push(`${draftWidgets} canvas widget(s) in draft state (e.g., "${state.unsavedWork.widgets.find(w => w.isDraft)?.title || 'Chart'}")`);
  }

  // Temporary calculations / formula scratchpad
  if (dirtyFormulas > 0) {
    const formula = state.temporaryCalculations.formulas.find(f => f.isDirty);
    details.push(`Unsaved formula scratchpad: "${formula?.name}" = \`${formula?.expression}\``);
  }

  // Selected component
  if (state.selection.selectedWidgetIds.length > 0) {
    const selectedWidget = state.unsavedWork.widgets.find(w => w.id === state.selection.selectedWidgetIds[0]);
    if (selectedWidget) {
      details.push(`Selected component: "${selectedWidget.title}" (${selectedWidget.type})`);
    }
  }

  // UI position
  if (state.ui.scrollPosition.scrollTop > 50) {
    details.push(`UI viewport scrolled to ${Math.round(state.ui.scrollPosition.scrollTop)}px down`);
  }

  // Partially completed action
  if (state.partiallyCompletedActions.inFlightJob) {
    const job = state.partiallyCompletedActions.inFlightJob;
    details.push(`In-progress pipeline: "${job.name}" (${job.progress}% completed - ${job.status})`);
  }

  // Active filters
  if (state.navigation.filterPills.length > 0) {
    details.push(`Applied filters: ${state.navigation.filterPills.join(', ')}`);
  }

  return {
    headline,
    subheadline,
    details,
    bulletCount: details.length
  };
}

/**
 * Creates an OperationalDelta from a mutation path
 */
export function createDelta(
  state: OperationalState,
  path: string,
  prevValue: any,
  nextValue: any,
  description: string
): OperationalDelta {
  return {
    id: 'delta_' + Math.random().toString(36).substring(2, 9),
    sessionId: state.meta.sessionId,
    deviceId: state.meta.lastModifiedByDeviceId,
    deviceName: state.meta.lastModifiedByDeviceName,
    timestamp: Date.now(),
    lamportClock: state.meta.lamportClock + 1,
    path,
    prevValue,
    nextValue,
    description
  };
}

/**
 * Applies deep path update to state immutably
 */
export function applyPathUpdate(state: OperationalState, path: string, value: any): OperationalState {
  const parts = path.split('.');
  const newState = JSON.parse(JSON.stringify(state)) as OperationalState;
  
  let current: any = newState;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!current[parts[i]]) current[parts[i]] = {};
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = value;

  // Bump version and lamport clock
  newState.meta.version += 1;
  newState.meta.lamportClock += 1;
  newState.meta.lastModifiedAt = Date.now();

  return newState;
}

