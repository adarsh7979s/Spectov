// ========================================================
// Operational Continuity Pill & Animated Replay (Neural Noir)
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { STEP_NAMES } from '../engine/capture';
import { CheckCircle2, Play, X, Loader2 } from 'lucide-react';

const SOURCE_LABELS: Record<string, string> = {
  wal: 'WAL Hydrated',
  magic_link: 'Magic Link Restored',
  handoff: 'Handoff Applied',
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
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-lg rounded-xl bg-[#111111] border border-[#C8A97E]/30 p-4 shadow-2xl animate-spring-up">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#C8A97E]/15">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D4B483]">
              [ REPLAY — STATE RESURRECTION ]
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#22C55E]/10 text-[#4ADE80] border border-[#22C55E]/25 font-semibold">
              {replayStepIndex >= 4 ? '100% LOCKED' : `STEP 0${Math.min(replayStepIndex + 1, 4)}/04`}
            </span>
          </div>

          <div className="divide-y divide-[#C8A97E]/10 border border-[#C8A97E]/20 rounded-lg overflow-hidden bg-[#0A0A0A]">
            {replayPhases.map((phase, idx) => {
              const isDone = replayStepIndex > idx || replayStepIndex >= 4;
              const isCurrent = replayStepIndex === idx;
              return (
                <div
                  key={phase.title}
                  className={`flex items-center justify-between px-3 py-2 text-xs transition-colors ${
                    isDone
                      ? 'bg-[#22C55E]/[0.06] text-[#F3EFEA]'
                      : isCurrent
                      ? 'bg-[#D4B483]/[0.08] text-[#F3EFEA]'
                      : 'text-[#8A857E]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80] flex-shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="w-3.5 h-3.5 text-[#D4B483] animate-spin flex-shrink-0" />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border border-[#C8A97E]/30 flex-shrink-0" />
                    )}
                    <span className="font-medium">{phase.title}</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#8A857E] truncate max-w-[180px]">
                    {phase.detail}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Subtle Bottom-Left Continuity Toast Pill (clears right Live Continuity footer) */}
      {resurrectionReport && !isReplayingResurrection && (
        <div className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#111111] border border-[#C8A97E]/30 shadow-lg animate-spring-up">
          <span className="w-2 h-2 rounded-full bg-[#4ADE80]" />
          <span className="font-mono text-[11px] text-[#F3EFEA] font-medium">
            {SOURCE_LABELS[resurrectionReport.source] || 'Restored'} · {resurrectionReport.recoveryMs}ms
          </span>
          <button
            onClick={triggerResurrectionReplay}
            title="Animate operational state replay"
            className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D4B483] hover:bg-[#E8D5B7] text-[#0A0A0A] text-[10px] font-semibold transition-colors"
          >
            <Play className="w-2.5 h-2.5" />
            Replay
          </button>
          <button
            onClick={dismissResurrectionReport}
            className="text-[#8A857E] hover:text-[#F3EFEA]"
            title="Dismiss"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </>
  );
};
