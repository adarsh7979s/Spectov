import { ConflictResolver } from '../src/engine/conflictResolver.ts';
import { createDefaultState } from '../src/engine/defaultState.ts';

function runConflictTests() {
  console.log('>>> [TEST] Running 3-Way Merge & CRDT Conflict Resolver Verification...\n');

  const baseState = createDefaultState('dev_base', 'Base Ancestor');
  baseState.unsavedWork.dashboardTitle = 'Original ARR Dashboard';
  baseState.workflow.currentStep = 2;

  // Case 1: Non-conflicting divergent edits
  console.log('Test 1: Non-conflicting edits from Laptop A and Tablet B...');
  const localLaptop = JSON.parse(JSON.stringify(baseState));
  localLaptop.workflow.currentStep = 3; // Laptop advanced step

  const remoteTablet = JSON.parse(JSON.stringify(baseState));
  remoteTablet.unsavedWork.widgets.push({
    id: 'w-tablet-new',
    type: 'kpi',
    title: 'Customer CAC',
    metric: 'CAC',
    value: '$340',
    x: 0,
    y: 0,
    w: 3,
    h: 2,
    isDraft: true
  }); // Tablet added a widget

  const merge1 = ConflictResolver.threeWayMerge(baseState, localLaptop, remoteTablet);
  console.log('  Conflicts detected:', merge1.hasConflicts);
  console.log('  Auto-resolved fields:', merge1.autoResolvedFields);

  if (merge1.hasConflicts) throw new Error('Expected clean merge, but conflicts were flagged!');
  if (merge1.mergedState.workflow.currentStep !== 3) throw new Error('Step not preserved in merge!');
  if (!merge1.mergedState.unsavedWork.widgets.some(w => w.id === 'w-tablet-new')) throw new Error('Tablet widget not merged!');
  console.log('✔ Non-conflicting 3-way merge PASSED.\n');

  // Case 2: True concurrent collision on same field
  console.log('Test 2: Direct collision on Dashboard Title...');
  localLaptop.unsavedWork.dashboardTitle = 'Executive ARR Review Q4';
  remoteTablet.unsavedWork.dashboardTitle = 'Global Enterprise ARR Acceleration';

  const merge2 = ConflictResolver.threeWayMerge(baseState, localLaptop, remoteTablet);
  console.log('  Conflicts detected:', merge2.hasConflicts);
  console.log('  Conflict target:', merge2.conflicts[0]?.fieldLabel);

  if (!merge2.hasConflicts || merge2.conflicts.length === 0) {
    throw new Error('Expected conflict on dashboardTitle, but none detected!');
  }
  console.log('✔ Direct collision properly caught and flagged for user resolution.\n');

  // Case 3: Resolution choice testing
  console.log('Test 3: Applying conflict resolution choices...');
  const resolvedKeepRemote = ConflictResolver.resolveConflict(merge2.mergedState, merge2.conflicts[0], 'keep_remote');
  if (resolvedKeepRemote.unsavedWork.dashboardTitle !== 'Global Enterprise ARR Acceleration') {
    throw new Error('Keep remote resolution failed!');
  }
  console.log('  Keep Remote resolved value:', resolvedKeepRemote.unsavedWork.dashboardTitle);

  const resolvedFork = ConflictResolver.resolveConflict(merge2.mergedState, merge2.conflicts[0], 'fork');
  console.log('  Fork branch created:', resolvedFork.meta.branchName);
  if (!resolvedFork.meta.branchName.includes('experiment')) {
    throw new Error('Fork branch naming failed!');
  }
  console.log('✔ Resolution choices (Keep Remote & Fork) PASSED.\n');

  console.log('🎉 ALL CONFLICT RESOLUTION TESTS PASSED PERFECTLY!\n');
}

runConflictTests();

