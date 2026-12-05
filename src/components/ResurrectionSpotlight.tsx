// ========================================================
// Operational Continuity Pill & Animated Replay (Concept 1)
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
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-lg rounded-xl bg-[#F7F7F5] border border-[#141414]/[0.16] p-4 shadow-2xl animate-spring-up">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#141414]/[0.1]">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1351AA]">
              [ REPLAY — STATE RESURRECTION ]
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#16A34A]/10 text-[#15803D] border border-[#16A34A]/25 font-semibold">
              {replayStepIndex >= 4 ? '100% LOCKED' : `STEP 0${Math.min(replayStepIndex + 1, 4)}/04`}
            </span>
          </div>

          <div className="divide-y divide-[#141414]/[0.08] border border-[#141414]/[0.1] rounded-lg overflow-hidden bg-white">
            {replayPhases.map((phase, idx) => {
              const isDone = replayStepIndex > idx || replayStepIndex >= 4;
              const isCurrent = replayStepIndex === idx;
              return (
                <div
                  key={phase.title}
                  className={`flex items-center justify-between px-3 py-2 text-xs transition-colors ${
                    isDone
                      ? 'bg-[#16A34A]/[0.05] text-[#141414]'
                      : isCurrent
                      ? 'bg-[#1351AA]/[0.06] text-[#141414]'
                      : 'text-[#8E8E87]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D] flex-shrink-0" />
                    ) : isCurrent ? (
                      <Loader2 className="w-3.5 h-3.5 text-[#1351AA] animate-spin flex-shrink-0" />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border border-[#141414]/20 flex-shrink-0" />
                    )}
                    <span className="font-medium">{phase.title}</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#73736D] truncate max-w-[180px]">
                    {phase.detail}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Subtle Bottom-Right Continuity Toast Pill matching Concept 1 */}
      {resurrectionReport && !isReplayingResurrection && (
        <div className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#F7F7F5] border border-[#141414]/[0.14] shadow-lg animate-spring-up">
          <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
          <span className="font-mono text-[11px] text-[#141414] font-medium">
            {SOURCE_LABELS[resurrectionReport.source] || 'Restored'} · {resurrectionReport.recoveryMs}ms
          </span>
          <button
            onClick={triggerResurrectionReplay}
            title="Animate operational state replay"
            className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1351AA] hover:bg-[#0F428D] text-white text-[10px] font-semibold transition-colors"
          >
            <Play className="w-2.5 h-2.5" />
            Replay
          </button>
          <button
            onClick={dismissResurrectionReport}
            className="text-[#73736D] hover:text-[#141414]"
            title="Dismiss"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </>
  );
};
