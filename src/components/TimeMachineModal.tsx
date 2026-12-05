// ========================================================
// Time-Travel & Operational Event Sourcing Modal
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/40 backdrop-blur-sm animate-spring-up">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-xl bg-[#F7F7F5] border border-[#141414]/[0.16] p-6 shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between pb-4 border-b border-[#141414]/[0.1] flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-white border border-[#141414]/[0.12] text-[#1351AA]">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#141414]">
                Time-Travel Event Timeline
              </h2>
              <p className="text-xs text-[#6B6B66]">
                Persisted causal checkpoints & crash-recovery restore points.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#73736D] hover:text-[#141414] hover:bg-[#ECECE8]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-4 divide-y divide-[#141414]/[0.08] border border-[#141414]/[0.1] rounded-xl overflow-y-auto flex-1 bg-white">
          {checkpoints.map((cp) => {
            const timeStr = new Date(cp.timestamp).toLocaleTimeString();
            const stepName = STEP_NAMES[cp.step] || `Stage ${cp.step}`;

            return (
              <div
                key={cp.id}
                className={`p-3.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  cp.isCrashRecoveryPoint
                    ? 'bg-[#DC2626]/[0.04] hover:bg-[#DC2626]/[0.07]'
                    : 'hover:bg-[#F7F7F5]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[#141414] font-mono">
                      {cp.label}
                    </span>
                    {cp.isCrashRecoveryPoint && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#DC2626]/10 text-[#B91C1C] border border-[#DC2626]/25">
                        RECOVERY POINT
                      </span>
                    )}
                    <span className="text-[10px] text-[#73736D] font-mono">
                      v{cp.stateSnapshot.meta.version}
                    </span>
                  </div>

                  <p className="text-xs text-[#444440]">{cp.description}</p>

                  <div className="flex items-center gap-3 text-[10px] text-[#73736D] font-mono pt-0.5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {timeStr}
                    </span>
                    <span>{cp.deviceName}</span>
                    <span className="text-[#1351AA] font-semibold">0{cp.step} · {stepName}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    restoreCheckpoint(cp.id);
                    onClose();
                  }}
                  className="btn-paper flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold self-start sm:self-center flex-shrink-0"
                >
                  <RotateCcw className="w-3 h-3 text-[#1351AA]" />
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
