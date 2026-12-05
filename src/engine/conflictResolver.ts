// ========================================================
// Conflict Detection & 3-Way Merge Resolution Engine
// ========================================================
import type { OperationalState, StateConflict, CanvasWidget, MetricFormula, AutomationRule } from '../types/index.ts';

export interface MergeResult {
  hasConflicts: boolean;
  conflicts: StateConflict[];
  mergedState: OperationalState;
  autoResolvedFields: string[];
}

export class ConflictResolver {
  /**
   * 3-Way Merge between Base (Ancestor), Local (e.g. Laptop A), and Remote (e.g. Tablet B)
   */
  public static threeWayMerge(
    base: OperationalState,
    local: OperationalState,
    remote: OperationalState
  ): MergeResult {
    const conflicts: StateConflict[] = [];
    const autoResolvedFields: string[] = [];

    // Clone local as the starting merged candidate
    const merged: OperationalState = JSON.parse(JSON.stringify(local));
    merged.meta.version = Math.max(local.meta.version, remote.meta.version) + 1;
    merged.meta.lamportClock = Math.max(local.meta.lamportClock, remote.meta.lamportClock) + 1;
    merged.meta.lastModifiedAt = Date.now();

    // 1. Dashboard Title Conflict Check
    if (local.unsavedWork.dashboardTitle !== remote.unsavedWork.dashboardTitle) {
      if (local.unsavedWork.dashboardTitle === base.unsavedWork.dashboardTitle) {
        // Local didn't change it, remote did -> auto take remote
        merged.unsavedWork.dashboardTitle = remote.unsavedWork.dashboardTitle;
        autoResolvedFields.push('Dashboard Title (applied remote change)');
      } else if (remote.unsavedWork.dashboardTitle === base.unsavedWork.dashboardTitle) {
        // Remote didn't change it, local did -> keep local
        merged.unsavedWork.dashboardTitle = local.unsavedWork.dashboardTitle;
        autoResolvedFields.push('Dashboard Title (kept local change)');
      } else {
        // True conflict: both edited dashboardTitle differently
        conflicts.push({
          id: 'conflict_title_' + Date.now(),
          path: 'unsavedWork.dashboardTitle',
          fieldLabel: 'Dashboard Title',
          baseValue: base.unsavedWork.dashboardTitle,
          localValue: local.unsavedWork.dashboardTitle,
          remoteValue: remote.unsavedWork.dashboardTitle,
          localDevice: {
            id: local.meta.lastModifiedByDeviceId,
            name: local.meta.lastModifiedByDeviceName,
            timestamp: local.meta.lastModifiedAt
          },
          remoteDevice: {
            id: remote.meta.lastModifiedByDeviceId,
            name: remote.meta.lastModifiedByDeviceName,
            timestamp: remote.meta.lastModifiedAt
          }
        });
      }
    }

    // 2. Workflow Stage Conflict Check
    if (local.workflow.currentStep !== remote.workflow.currentStep) {
      if (local.workflow.currentStep === base.workflow.currentStep) {
        merged.workflow.currentStep = remote.workflow.currentStep;
        autoResolvedFields.push('Workflow Stage (advanced to remote stage)');
      } else if (remote.workflow.currentStep === base.workflow.currentStep) {
        merged.workflow.currentStep = local.workflow.currentStep;
        autoResolvedFields.push('Workflow Stage (kept local stage)');
      } else {
        // Take the further advanced step or report conflict
        conflicts.push({
          id: 'conflict_step_' + Date.now(),
          path: 'workflow.currentStep',
          fieldLabel: 'Workflow Stage',
          baseValue: `Stage ${base.workflow.currentStep}`,
          localValue: `Stage ${local.workflow.currentStep}`,
          remoteValue: `Stage ${remote.workflow.currentStep}`,
          localDevice: {
            id: local.meta.lastModifiedByDeviceId,
            name: local.meta.lastModifiedByDeviceName,
            timestamp: local.meta.lastModifiedAt
          },
          remoteDevice: {
            id: remote.meta.lastModifiedByDeviceId,
            name: remote.meta.lastModifiedByDeviceName,
            timestamp: remote.meta.lastModifiedAt
          }
        });
      }
    }

    // 3. Canvas Widgets Granular CRDT Set Merge
    const localWidgetsMap = new Map<string, CanvasWidget>(local.unsavedWork.widgets.map(w => [w.id, w]));
    const remoteWidgetsMap = new Map<string, CanvasWidget>(remote.unsavedWork.widgets.map(w => [w.id, w]));
    const baseWidgetsMap = new Map<string, CanvasWidget>(base.unsavedWork.widgets.map(w => [w.id, w]));

    const mergedWidgets: CanvasWidget[] = [];
    const allWidgetIds = Array.from(new Set([...localWidgetsMap.keys(), ...remoteWidgetsMap.keys()]));

    for (const wId of allWidgetIds) {
      const wLocal = localWidgetsMap.get(wId);
      const wRemote = remoteWidgetsMap.get(wId);
      const wBase = baseWidgetsMap.get(wId);

      if (wLocal && !wRemote) {
        // Exists in local only
        if (!wBase) {
          // Newly added on local -> keep!
          mergedWidgets.push(wLocal);
          autoResolvedFields.push(`Added widget "${wLocal.title}" from local`);
        } else if (JSON.stringify(wLocal) === JSON.stringify(wBase)) {
          // Deleted on remote and untouched locally -> honor remote deletion
          autoResolvedFields.push(`Removed widget "${wLocal.title}" deleted on remote`);
        } else {
          mergedWidgets.push(wLocal);
          autoResolvedFields.push(`Kept locally modified widget "${wLocal.title}"`);
        }
      } else if (!wLocal && wRemote) {
        // Exists in remote only
        if (!wBase) {
          // Newly added on remote -> keep!
          mergedWidgets.push(wRemote);
          autoResolvedFields.push(`Merged newly created widget "${wRemote.title}" from remote`);
        } else if (JSON.stringify(wRemote) !== JSON.stringify(wBase)) {
          mergedWidgets.push(wRemote);
          autoResolvedFields.push(`Restored widget "${wRemote.title}" edited on remote`);
        }
      } else if (wLocal && wRemote) {
        // Exists in both: compare content
        if (JSON.stringify(wLocal) === JSON.stringify(wRemote)) {
          mergedWidgets.push(wLocal);
        } else {
          // Both modified same widget!
          if (JSON.stringify(wLocal) === JSON.stringify(wBase)) {
            // Local didn't touch it, remote did
            mergedWidgets.push(wRemote);
            autoResolvedFields.push(`Updated widget "${wRemote.title}" from remote`);
          } else if (JSON.stringify(wRemote) === JSON.stringify(wBase)) {
            // Remote didn't touch it, local did
            mergedWidgets.push(wLocal);
            autoResolvedFields.push(`Preserved local widget edits for "${wLocal.title}"`);
          } else {
            // Direct conflict on widget properties
            conflicts.push({
              id: 'conflict_widget_' + wId,
              path: `unsavedWork.widgets.${wId}`,
              fieldLabel: `Widget "${wLocal.title}" Layout & Value`,
              baseValue: wBase ? `${wBase.title}: ${wBase.value}` : 'N/A',
              localValue: `${wLocal.title}: ${wLocal.value} (pos: ${wLocal.x},${wLocal.y})`,
              remoteValue: `${wRemote.title}: ${wRemote.value} (pos: ${wRemote.x},${wRemote.y})`,
              localPayload: wLocal,
              remotePayload: wRemote,
              localDevice: {
                id: local.meta.lastModifiedByDeviceId,
                name: local.meta.lastModifiedByDeviceName,
                timestamp: local.meta.lastModifiedAt
              },
              remoteDevice: {
                id: remote.meta.lastModifiedByDeviceId,
                name: remote.meta.lastModifiedByDeviceName,
                timestamp: remote.meta.lastModifiedAt
              }
            });
            // Default to local for merged draft until user resolves
            mergedWidgets.push(wLocal);
          }
        }
      }
    }
    merged.unsavedWork.widgets = mergedWidgets;

    // 4. Temporary Calculations (Formulas) 3-Way Merge
    const baseFormulasMap = new Map<string, MetricFormula>(base.temporaryCalculations.formulas.map(f => [f.id, f]));
    const localFormulasMap = new Map<string, MetricFormula>(local.temporaryCalculations.formulas.map(f => [f.id, f]));
    const remoteFormulasMap = new Map<string, MetricFormula>(remote.temporaryCalculations.formulas.map(f => [f.id, f]));
    const allFormulaIds = Array.from(new Set([...localFormulasMap.keys(), ...remoteFormulasMap.keys()]));
    const mergedFormulas: MetricFormula[] = [];

    for (const fId of allFormulaIds) {
      const fLocal = localFormulasMap.get(fId);
      const fRemote = remoteFormulasMap.get(fId);
      const fBase = baseFormulasMap.get(fId);

      if (fLocal && !fRemote) {
        if (!fBase || JSON.stringify(fLocal) !== JSON.stringify(fBase)) {
          mergedFormulas.push(fLocal);
        }
      } else if (!fLocal && fRemote) {
        if (!fBase) {
          mergedFormulas.push(fRemote);
          autoResolvedFields.push(`Merged new formula "${fRemote.name}" from remote`);
        }
      } else if (fLocal && fRemote) {
        if (JSON.stringify(fLocal) === JSON.stringify(fRemote)) {
          mergedFormulas.push(fLocal);
        } else if (JSON.stringify(fLocal) === JSON.stringify(fBase)) {
          mergedFormulas.push(fRemote);
          autoResolvedFields.push(`Updated formula "${fRemote.name}" from remote`);
        } else if (JSON.stringify(fRemote) === JSON.stringify(fBase)) {
          mergedFormulas.push(fLocal);
        } else {
          conflicts.push({
            id: 'conflict_formula_' + fId,
            path: `temporaryCalculations.formulas.${fId}`,
            fieldLabel: `Formula "${fLocal.name}"`,
            baseValue: fBase?.expression || 'N/A',
            localValue: fLocal.expression,
            remoteValue: fRemote.expression,
            localPayload: fLocal,
            remotePayload: fRemote,
            localDevice: {
              id: local.meta.lastModifiedByDeviceId,
              name: local.meta.lastModifiedByDeviceName,
              timestamp: local.meta.lastModifiedAt
            },
            remoteDevice: {
              id: remote.meta.lastModifiedByDeviceId,
              name: remote.meta.lastModifiedByDeviceName,
              timestamp: remote.meta.lastModifiedAt
            }
          });
          mergedFormulas.push(fLocal);
        }
      }
    }
    merged.temporaryCalculations.formulas = mergedFormulas;

    // 4b. Scratchpad Notes 3-Way Merge
    if (local.temporaryCalculations.scratchpadNotes !== remote.temporaryCalculations.scratchpadNotes) {
      if (local.temporaryCalculations.scratchpadNotes === base.temporaryCalculations.scratchpadNotes) {
        merged.temporaryCalculations.scratchpadNotes = remote.temporaryCalculations.scratchpadNotes;
        autoResolvedFields.push('Scratchpad Notes (applied remote edit)');
      } else if (remote.temporaryCalculations.scratchpadNotes !== base.temporaryCalculations.scratchpadNotes) {
        merged.temporaryCalculations.scratchpadNotes =
          `${local.temporaryCalculations.scratchpadNotes}\n\n// --- Merged from ${remote.meta.lastModifiedByDeviceName} ---\n${remote.temporaryCalculations.scratchpadNotes}`;
        autoResolvedFields.push('Scratchpad Notes (auto-merged both devices)');
      }
    }

    // 4c. Filter Pills & Automations Set Merge
    const baseFilters = new Set(base.navigation.filterPills);
    const localFilters = new Set(local.navigation.filterPills);
    const remoteFilters = new Set(remote.navigation.filterPills);
    const unionFilters = Array.from(new Set([...localFilters, ...remoteFilters])).filter(
      f => !(baseFilters.has(f) && (!localFilters.has(f) || !remoteFilters.has(f)))
    );
    if (JSON.stringify(unionFilters) !== JSON.stringify(local.navigation.filterPills)) {
      merged.navigation.filterPills = unionFilters;
      autoResolvedFields.push('Data Filters (3-way set merged)');
    }

    const baseRules = new Map<string, AutomationRule>((base.automations || []).map(r => [r.id, r]));
    const localRules = new Map<string, AutomationRule>((local.automations || []).map(r => [r.id, r]));
    const remoteRules = new Map<string, AutomationRule>((remote.automations || []).map(r => [r.id, r]));
    const allRuleIds = Array.from(new Set([...localRules.keys(), ...remoteRules.keys()]));
    if (allRuleIds.length > 0) {
      merged.automations = allRuleIds.map(id => {
        const rL = localRules.get(id);
        const rR = remoteRules.get(id);
        const rB = baseRules.get(id);
        if (rL && rR && JSON.stringify(rL) === JSON.stringify(rB)) return rR;
        return (rL || rR)!;
      });
    }

    // 5. In-flight jobs: retain most recent progress
    if (remote.partiallyCompletedActions.inFlightJob && local.partiallyCompletedActions.inFlightJob) {
      if (remote.partiallyCompletedActions.inFlightJob.progress > local.partiallyCompletedActions.inFlightJob.progress) {
        merged.partiallyCompletedActions.inFlightJob = remote.partiallyCompletedActions.inFlightJob;
        autoResolvedFields.push('Updated in-flight pipeline progress to higher completion');
      }
    } else if (remote.partiallyCompletedActions.inFlightJob && !local.partiallyCompletedActions.inFlightJob) {
      merged.partiallyCompletedActions.inFlightJob = remote.partiallyCompletedActions.inFlightJob;
    }

    return {
      hasConflicts: conflicts.length > 0,
      conflicts,
      mergedState: merged,
      autoResolvedFields
    };
  }

  /**
   * Applies resolution choice to a specific conflict
   */
  public static resolveConflict(
    state: OperationalState,
    conflict: StateConflict,
    choice: 'keep_local' | 'keep_remote' | 'merge_both' | 'fork'
  ): OperationalState {
    const updated = JSON.parse(JSON.stringify(state)) as OperationalState;

    if (choice === 'keep_remote') {
      if (conflict.path === 'unsavedWork.dashboardTitle') {
        updated.unsavedWork.dashboardTitle = conflict.remoteValue;
      } else if (conflict.path === 'workflow.currentStep') {
        const stepNum = parseInt(String(conflict.remoteValue).replace('Stage ', ''), 10);
        if (!isNaN(stepNum)) updated.workflow.currentStep = stepNum;
      } else if (conflict.path.startsWith('unsavedWork.widgets.') && conflict.remotePayload) {
        const wId = conflict.path.replace('unsavedWork.widgets.', '');
        const idx = updated.unsavedWork.widgets.findIndex(w => w.id === wId);
        if (idx >= 0) updated.unsavedWork.widgets[idx] = conflict.remotePayload;
        else updated.unsavedWork.widgets.push(conflict.remotePayload);
      } else if (conflict.path.startsWith('temporaryCalculations.formulas.') && conflict.remotePayload) {
        const fId = conflict.path.replace('temporaryCalculations.formulas.', '');
        const idx = updated.temporaryCalculations.formulas.findIndex(f => f.id === fId);
        if (idx >= 0) updated.temporaryCalculations.formulas[idx] = conflict.remotePayload;
        else updated.temporaryCalculations.formulas.push(conflict.remotePayload);
      }
    } else if (choice === 'merge_both') {
      if (conflict.path === 'unsavedWork.dashboardTitle') {
        updated.unsavedWork.dashboardTitle = `${conflict.localValue} & ${conflict.remoteValue}`;
      } else if (conflict.path === 'workflow.currentStep') {
        const localNum = parseInt(String(conflict.localValue).replace('Stage ', ''), 10);
        const remoteNum = parseInt(String(conflict.remoteValue).replace('Stage ', ''), 10);
        if (!isNaN(localNum) && !isNaN(remoteNum)) {
          updated.workflow.currentStep = Math.max(localNum, remoteNum);
        }
      } else if (conflict.path.startsWith('unsavedWork.widgets.') && conflict.remotePayload) {
        // Preserve both as separate side-by-side widgets
        const clonedRemote = JSON.parse(JSON.stringify(conflict.remotePayload)) as CanvasWidget;
        clonedRemote.id = `${clonedRemote.id}-merged`;
        clonedRemote.title = `${clonedRemote.title} (Remote)`;
        clonedRemote.isDraft = true;
        updated.unsavedWork.widgets.push(clonedRemote);
      } else if (conflict.path.startsWith('temporaryCalculations.formulas.') && conflict.remotePayload) {
        const clonedRemote = JSON.parse(JSON.stringify(conflict.remotePayload)) as MetricFormula;
        clonedRemote.id = `${clonedRemote.id}-merged`;
        clonedRemote.name = `${clonedRemote.name} (Remote Variant)`;
        clonedRemote.isDirty = true;
        updated.temporaryCalculations.formulas.push(clonedRemote);
      }
    } else if (choice === 'fork') {
      // Fork into alternate branch
      updated.meta.branchName = `experiment_${conflict.localDevice.name.toLowerCase().replace(/\s+/g, '-')}_branch`;
    }

    updated.meta.version += 1;
    updated.meta.lamportClock += 1;
    updated.meta.lastModifiedAt = Date.now();
    return updated;
  }
}

