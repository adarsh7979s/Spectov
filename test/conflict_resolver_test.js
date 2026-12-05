import { ConflictResolver } from '../src/engine/conflictResolver.ts';
import { createDefaultState } from '../src/engine/defaultState.ts';
import { evaluateFormulaExpression } from '../src/engine/formulaEngine.ts';
import { encodePortableState, decodePortableState } from '../src/engine/portableState.ts';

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

  // Case 4: Widget conflict resolution (keep_remote & merge_both)
  console.log('Test 4: Widget conflict detection & resolution...');
  const wLocal = JSON.parse(JSON.stringify(baseState));
  const wRemote = JSON.parse(JSON.stringify(baseState));
  wLocal.unsavedWork.widgets[0].value = '$190,000';
  wRemote.unsavedWork.widgets[0].value = '$205,000';
  const mergeWidget = ConflictResolver.threeWayMerge(baseState, wLocal, wRemote);
  if (!mergeWidget.hasConflicts || !mergeWidget.conflicts.some(c => c.path.startsWith('unsavedWork.widgets.'))) {
    throw new Error('Expected widget conflict to be detected!');
  }
  const widgetConflict = mergeWidget.conflicts.find(c => c.path.startsWith('unsavedWork.widgets.'));
  const resolvedWidgetRemote = ConflictResolver.resolveConflict(mergeWidget.mergedState, widgetConflict, 'keep_remote');
  if (resolvedWidgetRemote.unsavedWork.widgets[0].value !== '$205,000') {
    throw new Error('Widget keep_remote resolution failed!');
  }
  const resolvedWidgetBoth = ConflictResolver.resolveConflict(mergeWidget.mergedState, widgetConflict, 'merge_both');
  if (resolvedWidgetBoth.unsavedWork.widgets.length !== mergeWidget.mergedState.unsavedWork.widgets.length + 1) {
    throw new Error('Widget merge_both should preserve both widgets!');
  }
  console.log('✔ Widget conflict resolution PASSED.\n');

  // Case 5: Safe formula evaluation engine
  console.log('Test 5: Live recursive-descent formula evaluator...');
  const f1 = evaluateFormulaExpression('SUM(NewMRR, ExpansionMRR) - ChurnMRR', 'Net Expansion MRR');
  if (f1.status !== 'valid' || f1.numericValue !== 184520 || f1.formattedOutput !== '$184,520') {
    throw new Error(`Unexpected MRR formula result: ${JSON.stringify(f1)}`);
  }
  const f2 = evaluateFormulaExpression('CashReserves / (GrossBurnRate * 1.08)', 'Magic Runway Ratio');
  if (f2.status !== 'valid' || Math.abs(f2.numericValue - 28.4) > 0.05) {
    throw new Error(`Unexpected runway result: ${JSON.stringify(f2)}`);
  }
  const fErr = evaluateFormulaExpression('100 / 0', 'Bad');
  if (fErr.status !== 'error') {
    throw new Error('Division by zero should return error status!');
  }
  console.log('✔ Safe formula evaluator PASSED.\n');

  // Case 6: Portable Magic Resume Link round-trip
  console.log('Test 6: Portable state URL token round-trip...');
  const token = encodePortableState(resolvedWidgetRemote);
  const decoded = decodePortableState(token);
  if (!decoded || decoded.meta.sessionId !== resolvedWidgetRemote.meta.sessionId || decoded.unsavedWork.widgets[0].value !== '$205,000') {
    throw new Error('Portable state round-trip failed!');
  }
  console.log('✔ Portable Magic Resume Link round-trip PASSED.\n');

  console.log('🎉 ALL TESTS PASSED PERFECTLY!\n');
}

runConflictTests();

