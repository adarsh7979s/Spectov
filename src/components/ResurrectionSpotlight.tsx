// ========================================================
// Operational Continuity HUD & Animated Resurrection Replay
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { STEP_NAMES } from '../engine/capture';
import {
  Sparkles,
  CheckCircle2,
  Play,
  X,
  ShieldCheck,
  Zap,
  Loader2
} from 'lucide-react';

const SOURCE_LABELS: Record<string, string> = {
  wal: 'Crash-Proof WAL Hydrated',
  magic_link: 'Magic Resume Link Restored',
  handoff: 'Cross-Device Handoff Applied',
  stale_return: 'Multi-Day Session Recalled'
};

export const ResurrectionSpotlight: React.FC = () => {
  const {
    state,
    resurrectionReport,
    dismissResurrectionReport,
    isReplayingResurrection,
    replayStepIndex,
    triggerResurrectionReplay
  } = useOperationalState();

  const replayPhases = [
    {
      title: 'Decoding WAL & Causal Clock',
      detail: `Version v${state.meta.version} • Lamport #${state.meta.lamportClock}`
    },
    {
      title: `Restoring Stage ${state.workflow.currentStep}`,
      detail: STEP_NAMES[state.workflow.currentStep] || 'Active Workflow Stage'
    },
    {
      title: 'Reconstructing Unsaved Drafts & Formulas',
      detail: `${state.unsavedWork.widgets.length} widgets • ${state.temporaryCalculations.formulas.length} live formulas`
    },
    {
      title: 'Locking Viewport Scroll & Focus',
      detail: `Scroll ${Math.round(state.ui.scrollPosition.scrollTop)}px • ${state.selection.selectedWidgetIds[0] || 'Canvas'}`
    }
  ];

  return (
    <>
      {/* Animated Step-by-Step Resurrection Spotlight */}
      {isReplayingResurrection && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-lg rounded-2xl bg-slate-900/95 border border-indigo-500/60 p-4 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
              <Sparkles className="w-4 h-4 text-indigo-400 animate-spin" />
              <span>Operational State Resurrection Replay</span>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {replayStepIndex >= 4 ? '100% Restored' : `Step ${Math.min(replayStepIndex + 1, 4)} / 4`}
            </span>
          </div>

          <div className="space-y-2">
            {replayPhases.map((phase, idx) => {
              const isDone = replayStepIndex > idx || replayStepIndex >= 4;
              const isCurrent = replayStepIndex === idx;
              return (
                <div
                  key={phase.title}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs transition-all ${
                    isDone
                      ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                      : isCurrent
                      ? 'bg-indigo-950/50 border-indigo-500/60 text-white shadow-sm'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-500'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="w-4 h-4 text-indigo-400 animate-spin flex-shrink-0" />
                    ) : (
                      <span className="w-4 h-4 rounded-full border border-slate-700 flex-shrink-0" />
                    )}
                    <span className="font-semibold">{phase.title}</span>
                  </div>
                  <span className="font-mono text-[10px] opacity-80 truncate max-w-[180px]">
                    {phase.detail}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Continuity Telemetry HUD */}
      {resurrectionReport && !isReplayingResurrection && (
        <div className="fixed bottom-4 right-4 z-40 max-w-sm rounded-2xl bg-slate-900/95 border border-emerald-500/40 p-3.5 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  {SOURCE_LABELS[resurrectionReport.source] || 'Operational State Restored'}
                </div>
                <div className="text-[10px] font-mono text-emerald-300 flex items-center gap-2 mt-0.5">
                  <span className="flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    {resurrectionReport.recoveryMs}ms
                  </span>
                  <span>•</span>
                  <span>{(resurrectionReport.payloadBytes / 1024).toFixed(1)} KB</span>
                  <span>•</span>
                  <span>0% Loss</span>
                </div>
              </div>
            </div>

            <button
              onClick={dismissResurrectionReport}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              title="Dismiss telemetry"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80">
            <span className="text-[10px] text-slate-400 truncate">
              {resurrectionReport.preservedItems[0]}
            </span>
            <button
              onClick={triggerResurrectionReplay}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold flex-shrink-0 transition-colors"
            >
              <Play className="w-3 h-3" />
              Replay
            </button>
          </div>
        </div>
      )}
    </>
  );
};
