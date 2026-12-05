// ========================================================
// Stage 5: Review, Permissions & Operational Deployment
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../../engine/StateContext';
import { GlideTabs, SectionIndex, SlidingCounter } from '../MotionPrimitives';
import { Rocket, ShieldCheck, Play, Pause, Lock } from 'lucide-react';
import confetti from 'canvas-confetti';
import type { RoleType } from '../../types/index.ts';

export const Stage5ReviewDeploy: React.FC = () => {
  const { state, updateState } = useOperationalState();
  const [isDeploying, setIsDeploying] = useState(false);
  const [deploySuccess, setDeploySuccess] = useState(false);

  const inFlightJob = state.partiallyCompletedActions.inFlightJob;
  const currentRole = state.permissions.currentRole;
  const canPublish = state.permissions.simulatedRestrictions.canPublish;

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

  const handleRoleChange = (role: RoleType) => {
    updateState(prev => {
      prev.permissions.currentRole = role;
      prev.permissions.simulatedRestrictions.canPublish = role === 'Admin';
      prev.permissions.simulatedRestrictions.canEditFormulas = role !== 'Viewer';
      prev.permissions.simulatedRestrictions.canExport = role !== 'Viewer';
      return prev;
    }, `Switched operational role to ${role}`);
  };

  const handlePublish = () => {
    if (!canPublish) return;
    setIsDeploying(true);

    setTimeout(() => {
      setIsDeploying(false);
      setDeploySuccess(true);
      confetti({
        particleCount: 90,
        spread: 65,
        origin: { y: 0.6 }
      });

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
    }, 1000);
  };

  const roleOptions: Array<{ id: RoleType; label: string }> = [
    { id: 'Admin', label: 'Admin' },
    { id: 'Analyst', label: 'Analyst' },
    { id: 'Viewer', label: 'Viewer' }
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-6 sm:p-8 animate-spring-up">
      <SectionIndex
        index="05"
        label="Review, RBAC & Deployment"
        rightSlot={
          <span className="font-mono text-[10px] text-[#B45309] font-semibold">
            {state.unsavedWork.uncommittedEditsCount} PENDING COMMITS
          </span>
        }
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold tracking-[-0.02em] text-[#141414]">
            Operational Review, Security & Release
          </h2>
          <p className="text-xs text-[#6B6B66] mt-1">
            Inspect resumable in-flight tasks, verify RBAC permissions, and commit operational drafts.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="text-[11px] font-mono text-[#73736D]">ROLE</span>
          <GlideTabs
            size="xs"
            options={roleOptions}
            value={currentRole}
            onChange={handleRoleChange}
          />
        </div>
      </div>

      {/* In-Flight Pipeline */}
      {inFlightJob && (
        <div className="p-5 rounded-xl paper-card">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  inFlightJob.status === 'running' || inFlightJob.status === 'completed'
                    ? 'bg-[#16A34A]'
                    : 'bg-[#D97706]'
                }`}
              />
              <h3 className="text-sm font-semibold text-[#141414]">
                Resumable Pipeline: {inFlightJob.name}
              </h3>
            </div>
            <button
              onClick={toggleJobStatus}
              className="btn-paper flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
            >
              {inFlightJob.status === 'running' ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#B45309]" />
                  Pause Pipeline
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#15803D]" />
                  Resume Pipeline
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-[#6B6B66] font-mono mb-3">
            {inFlightJob.stageDescription}
          </p>

          <div className="w-full bg-[#ECECE8] rounded-full h-2 overflow-hidden border border-[#141414]/[0.08]">
            <div
              className="bg-[#1351AA] h-full rounded-full transition-all duration-500 ease-spring"
              style={{ width: `${inFlightJob.progress}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] text-[#73736D] font-mono mt-2">
            <span>WAL-CHECKPOINTED PROGRESS</span>
            <SlidingCounter value={inFlightJob.progress} suffix="%" className="text-[#141414] font-semibold" />
          </div>
        </div>
      )}

      {/* Staged Changes Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-[#141414]/[0.12] border border-[#141414]/[0.12] rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 bg-[#F7F7F5] space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#73736D]">
            Canvas & Layout State
          </div>
          <ul className="text-xs text-[#141414] space-y-1 font-mono">
            <li>Title: "{state.unsavedWork.dashboardTitle}"</li>
            <li>{state.unsavedWork.widgets.length} widgets ({state.unsavedWork.widgets.filter(w => w.isDraft).length} draft)</li>
          </ul>
        </div>

        <div className="p-4 bg-[#F7F7F5] space-y-2">
          <div className="text-[11px] font-mono uppercase tracking-[0.1em] text-[#73736D]">
            Calculations & Pipelines
          </div>
          <ul className="text-xs text-[#141414] space-y-1 font-mono">
            <li>{state.temporaryCalculations.formulas.length} active formulas</li>
            <li>Background job: {inFlightJob?.status || 'none'} ({inFlightJob?.progress ?? 0}%)</li>
          </ul>
        </div>
      </div>

      {/* Deploy Bar */}
      <div className="p-5 rounded-xl paper-card flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
            <h4 className="text-sm font-semibold text-[#141414]">
              Commit & Synchronize Master Operational State
            </h4>
          </div>
          <p className="text-xs text-[#6B6B66] mt-1">
            {canPublish
              ? 'Admin permissions verified — ready to publish across all connected nodes.'
              : `Permission restricted — ${currentRole} role cannot publish to production.`}
          </p>
        </div>

        <button
          disabled={!canPublish || isDeploying}
          onClick={handlePublish}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-xs transition-all ${
            canPublish
              ? 'btn-cobalt'
              : 'bg-[#E3E3DE] text-[#8E8E87] border border-[#141414]/[0.1] cursor-not-allowed'
          }`}
        >
          {isDeploying ? (
            <span>Deploying...</span>
          ) : !canPublish ? (
            <>
              <Lock className="w-3.5 h-3.5" />
              Restricted ({currentRole})
            </>
          ) : (
            <>
              <Rocket className="w-3.5 h-3.5" />
              Publish & Commit State
            </>
          )}
        </button>
      </div>

      {deploySuccess && (
        <div className="p-3.5 rounded-xl bg-[#16A34A]/10 border border-[#16A34A]/30 text-[#15803D] text-xs font-mono font-semibold text-center animate-spring-up">
          Operational state committed and synchronized across all active devices.
        </div>
      )}
    </div>
  );
};
