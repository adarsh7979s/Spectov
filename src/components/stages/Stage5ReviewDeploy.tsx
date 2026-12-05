// ========================================================
// Stage 5: Review, Permissions & Operational Deployment
// Solves: Partially completed actions, permissions, audit review
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { 
  Rocket, 
  ShieldCheck, 
  CheckCircle2, 
  Play, 
  Pause, 
  AlertTriangle, 
  Sparkles, 
  Layers, 
  UserCheck, 
  Lock 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { RoleType } from '../../types';

export const Stage5ReviewDeploy: React.FC = () => {
  const { state, updateState, updatePath } = useOperationalState();
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploySuccess, setDeploySuccess] = useState(false);

  const inFlightJob = state.partiallyCompletedActions.inFlightJob;
  const currentRole = state.permissions.currentRole;
  const canPublish = state.permissions.simulatedRestrictions.canPublish;

  // Toggle in-flight pipeline pause / resume
  const toggleJobStatus = () => {
    if (!inFlightJob) return;
    const nextStatus = inFlightJob.status === 'running' ? 'paused' : 'running';
    updateState(prev => {
      if (prev.partiallyCompletedActions.inFlightJob) {
        prev.partiallyCompletedActions.inFlightJob.status = nextStatus;
      }
      return prev;
    }, `${nextStatus === 'running' ? 'Resumed' : 'Paused'} background pipeline`);
  };

  // Change active session role
  const handleRoleChange = (role: RoleType) => {
    updateState(prev => {
      prev.permissions.currentRole = role;
      prev.permissions.simulatedRestrictions.canPublish = role === 'Admin';
      prev.permissions.simulatedRestrictions.canEditFormulas = role !== 'Viewer';
      prev.permissions.simulatedRestrictions.canExport = role !== 'Viewer';
      return prev;
    }, `Switched operational role to ${role}`);
  };

  // Trigger publication
  const handlePublish = () => {
    if (!canPublish) return;
    setIsDeploying(true);

    setTimeout(() => {
      setIsDeploying(false);
      setDeploySuccess(true);
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });

      // Clear draft flags
      updateState(prev => {
        prev.unsavedWork.widgets.forEach(w => { w.isDraft = false; });
        prev.temporaryCalculations.formulas.forEach(f => { f.isDirty = false; });
        prev.unsavedWork.dirtyFields = {};
        prev.unsavedWork.uncommittedEditsCount = 0;
        prev.workflow.pipelineStatus = 'ready';
        if (prev.partiallyCompletedActions.inFlightJob) {
          prev.partiallyCompletedActions.inFlightJob.status = 'completed';
          prev.partiallyCompletedActions.inFlightJob.progress = 100;
        }
        return prev;
      }, 'Successfully published and committed operational state to Cloud Production');
    }, 1200);
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Rocket className="w-5 h-5 text-indigo-400" />
            Stage 5: Operational Review, Security & Deployment
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Validate in-flight jobs, role permissions, and uncommitted operational state.
          </p>
        </div>

        {/* Role Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-400 font-medium">Session Role:</span>
          {(['Admin', 'Analyst', 'Viewer'] as RoleType[]).map(role => (
            <button
              key={role}
              onClick={() => handleRoleChange(role)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                currentRole === role
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'bg-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* In-Flight Pipeline Action Demonstration */}
      {inFlightJob && (
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <span className={`w-2.5 h-2.5 rounded-full ${inFlightJob.status === 'running' ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <h3 className="text-sm font-bold text-white">
                Partially Completed Action: {inFlightJob.name}
              </h3>
            </div>
            <button
              onClick={toggleJobStatus}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition-colors"
            >
              {inFlightJob.status === 'running' ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-amber-400" />
                  Pause Pipeline
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-emerald-400" />
                  Resume Pipeline
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-slate-400 font-mono mb-2">
            {inFlightJob.stageDescription}
          </p>

          <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
            <div
              className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
              style={{ width: `${inFlightJob.progress}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-slate-500 font-mono mt-1.5">
            <span>Operational task snapshot synced across devices</span>
            <span>{inFlightJob.progress}%</span>
          </div>
        </div>
      )}

      {/* Operational Change Checklist */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4 flex items-center justify-between">
          <span>Staged Operational Changes Checklist</span>
          <span className="text-indigo-400 font-mono">
            {state.unsavedWork.uncommittedEditsCount} Pending
          </span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2">
            <div className="text-xs font-semibold text-slate-300">Dashboard Layout & Content</div>
            <ul className="text-xs text-slate-400 space-y-1 font-mono">
              <li>- Title: "{state.unsavedWork.dashboardTitle}"</li>
              <li>- {state.unsavedWork.widgets.length} total widgets ({state.unsavedWork.widgets.filter(w => w.isDraft).length} draft additions)</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2">
            <div className="text-xs font-semibold text-slate-300">Calculations & Rules</div>
            <ul className="text-xs text-slate-400 space-y-1 font-mono">
              <li>- {state.temporaryCalculations.formulas.length} formulas in scratchpad</li>
              <li>- In-flight aggregation job: {inFlightJob?.status || 'none'}</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Deploy Button / Warning */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h4 className="text-base font-bold text-white">
              Ready to Commit & Synchronize Master Operational State
            </h4>
          </div>
          <p className="text-xs text-slate-300 mt-1">
            {canPublish
              ? 'Permissions verified: Admin access granted to publish operational changes.'
              : 'Permission restricted: Viewer role cannot publish to production.'}
          </p>
        </div>

        <button
          disabled={!canPublish || isDeploying}
          onClick={handlePublish}
          className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-xs shadow-xl transition-all ${
            canPublish
              ? 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-emerald-500 hover:scale-[1.02] text-white shadow-indigo-600/30'
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          {isDeploying ? (
            <span>Deploying Operational Changes...</span>
          ) : !canPublish ? (
            <>
              <Lock className="w-4 h-4" />
              Publish Restricted (Viewer)
            </>
          ) : (
            <>
              <Rocket className="w-4 h-4" />
              Publish & Commit State
            </>
          )}
        </button>
      </div>

      {deploySuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-semibold text-center animate-in fade-in">
          Operational state committed to Cloud and synchronized across all active devices!
        </div>
      )}
    </div>
  );
};

