// ========================================================
// Operational Continuity HUD & Animated Resurrection Replay
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { STEP_NAMES } from '../engine/capture';
import { CheckCircle2, Play, X, ShieldCheck, Zap, Loader2 } from 'lucide-react';

const SOURCE_LABELS: Record<string, string> = {
  wal: 'WAL Hydrated',
  magic_link: 'Magic Link Restored',
  handoff: 'Device Handoff Applied',
  stale_return: 'Multi-Day Recall'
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
      title: 'Decode WAL & Causal Clock',
      detail: `v${state.meta.version} · L#${state.meta.lamportClock}`
    },
    {
      title: `Restore Stage 0${state.workflow.currentStep}`,
      detail: STEP_NAMES[state.workflow.currentStep] || 'Workflow'
    },
    {
      title: 'Rebuild Drafts & Formulas',
      detail: `${state.unsavedWork.widgets.length} widgets · ${state.temporaryCalculations.formulas.length} formulas`
    },
    {
      title: 'Lock Scroll & Focus',
      detail: `${Math.round(state.ui.scrollPosition.scrollTop)}px · ${state.selection.selectedWidgetIds[0] || 'Canvas'}`
    }
  ];

  return (
    <>
      {isReplayingResurrection && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-lg rounded-xl bg-[#0E1014]/95 border border-white/[0.16] p-4 shadow-2xl backdrop-blur-xl animate-spring-up">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/[0.08]">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E8913C]">
              [ REPLAY — STATE RESURRECTION ]
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#22C55E]/15 text-[#22C55E] border border-[#22C55E]/30">
              {replayStepIndex >= 4 ? '100% LOCKED' : `STEP 0${Math.min(replayStepIndex + 1, 4)}/04`}
            </span>
          </div>

          <div className="divide-y divide-white/[0.06] border border-white/[0.08] rounded-lg overflow-hidden bg-[#07080A]">
            {replayPhases.map((phase, idx) => {
              const isDone = replayStepIndex > idx || replayStepIndex >= 4;
              const isCurrent = replayStepIndex === idx;
              return (
                <div
                  key={phase.title}
                  className={`flex items-center justify-between px-3 py-2 text-xs transition-colors ${
                    isDone
                      ? 'bg-[#22C55E]/[0.05] text-[#E4E4E7]'
                      : isCurrent
                      ? 'bg-[#E8913C]/[0.08] text-[#FAFAFA]'
                      : 'text-[#6E737D]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#22C55E] flex-shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="w-3.5 h-3.5 text-[#E8913C] animate-spin flex-shrink-0" />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border border-white/15 flex-shrink-0" />
                    )}
                    <span className="font-medium">{phase.title}</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#8E929B] truncate max-w-[180px]">
                    {phase.detail}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {resurrectionReport && !isReplayingResurrection && (
        <div className="fixed bottom-4 right-4 z-40 w-80 rounded-xl bg-[#0E1014]/95 border border-white/[0.14] p-3.5 shadow-2xl backdrop-blur-xl animate-spring-up">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 rounded-md bg-[#22C55E]/10 border border-[#22C55E]/25 text-[#22C55E]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-[#FAFAFA]">
                  {SOURCE_LABELS[resurrectionReport.source] || 'State Restored'}
                </div>
                <div className="text-[10px] font-mono text-[#8E929B] flex items-center gap-1.5 mt-0.5 tabular-nums">
                  <span className="text-[#22C55E] flex items-center gap-0.5">
                    <Zap className="w-2.5 h-2.5" />
                    {resurrectionReport.recoveryMs}ms
                  </span>
                  <span>·</span>
                  <span>{(resurrectionReport.payloadBytes / 1024).toFixed(1)} KB</span>
                  <span>·</span>
                  <span>0% loss</span>
                </div>
              </div>
            </div>

            <button
              onClick={dismissResurrectionReport}
              className="p-1 rounded-md text-[#8E929B] hover:text-[#FAFAFA] hover:bg-white/[0.05]"
              title="Dismiss telemetry"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 pt-2 border-t border-white/[0.07]">
            <span className="text-[10px] font-mono text-[#8E929B] truncate">
              {resurrectionReport.preservedItems[0]}
            </span>
            <button
              onClick={triggerResurrectionReplay}
              className="btn-keycap flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold flex-shrink-0"
            >
              <Play className="w-2.5 h-2.5" />
              Replay
            </button>
          </div>
        </div>
      )}
    </>
  );
};
