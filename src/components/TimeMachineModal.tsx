// ========================================================
// Time-Travel & Operational Event Sourcing Modal (Neural Noir)
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { History, X, RotateCcw, Clock } from 'lucide-react';
import { STEP_NAMES } from '../engine/capture';

interface TimeMachineModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TimeMachineModal: React.FC<TimeMachineModalProps> = ({ isOpen, onClose }) => {
  const { checkpoints, restoreCheckpoint } = useOperationalState();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-spring-up">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-xl bg-[#111111] border border-[#C8A97E]/30 p-6 shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between pb-4 border-b border-[#C8A97E]/15 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/25 text-[#D4B483]">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#F3EFEA]">
                Time-Travel Event Timeline
              </h2>
              <p className="text-xs text-[#8A857E]">
                Persisted causal checkpoints & crash-recovery restore points.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8A857E] hover:text-[#F3EFEA] hover:bg-[#171614]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-4 divide-y divide-[#C8A97E]/10 border border-[#C8A97E]/20 rounded-xl overflow-y-auto flex-1 bg-[#0A0A0A]">
          {checkpoints.map((cp) => {
            const timeStr = new Date(cp.timestamp).toLocaleTimeString();
            const stepName = STEP_NAMES[cp.step] || `Stage ${cp.step}`;

            return (
              <div
                key={cp.id}
                className={`p-3.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  cp.isCrashRecoveryPoint
                    ? 'bg-[#EF4444]/[0.06] hover:bg-[#EF4444]/[0.1]'
                    : 'hover:bg-[#171614]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[#F3EFEA] font-mono">
                      {cp.label}
                    </span>
                    {cp.isCrashRecoveryPoint && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#EF4444]/15 text-[#F87171] border border-[#EF4444]/30">
                        RECOVERY POINT
                      </span>
                    )}
                    <span className="text-[10px] text-[#8A857E] font-mono">
                      v{cp.stateSnapshot.meta.version}
                    </span>
                  </div>

                  <p className="text-xs text-[#B8B2AA]">{cp.description}</p>

                  <div className="flex items-center gap-3 text-[10px] text-[#8A857E] font-mono pt-0.5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {timeStr}
                    </span>
                    <span>{cp.deviceName}</span>
                    <span className="text-[#D4B483] font-semibold">0{cp.step} · {stepName}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    restoreCheckpoint(cp.id);
                    onClose();
                  }}
                  className="btn-noir flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold self-start sm:self-center flex-shrink-0"
                >
                  <RotateCcw className="w-3 h-3 text-[#D4B483]" />
                  Restore
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
