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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07080A]/85 backdrop-blur-md animate-spring-up">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-xl bg-[#0E1014] border border-white/[0.14] p-6 shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#15181E] border border-white/[0.1] text-[#E8913C]">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#FAFAFA]">
                Time-Travel Event Timeline
              </h2>
              <p className="text-xs text-[#8E929B]">
                Persisted causal checkpoints & crash-recovery restore points.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#8E929B] hover:text-[#FAFAFA] hover:bg-white/[0.05]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="my-4 divide-y divide-white/[0.07] border border-white/[0.08] rounded-xl overflow-y-auto flex-1 bg-[#07080A]">
          {checkpoints.map((cp) => {
            const timeStr = new Date(cp.timestamp).toLocaleTimeString();
            const stepName = STEP_NAMES[cp.step] || `Stage ${cp.step}`;

            return (
              <div
                key={cp.id}
                className={`p-3.5 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  cp.isCrashRecoveryPoint
                    ? 'bg-[#FF5A3A]/[0.06] hover:bg-[#FF5A3A]/[0.1]'
                    : 'hover:bg-white/[0.03]'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[#FAFAFA] font-mono">
                      {cp.label}
                    </span>
                    {cp.isCrashRecoveryPoint && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#FF5A3A]/15 text-[#FDA4AF] border border-[#FF5A3A]/35">
                        RECOVERY POINT
                      </span>
                    )}
                    <span className="text-[10px] text-[#8E929B] font-mono">
                      v{cp.stateSnapshot.meta.version}
                    </span>
                  </div>

                  <p className="text-xs text-[#A1A1AA]">{cp.description}</p>

                  <div className="flex items-center gap-3 text-[10px] text-[#6E737D] font-mono pt-0.5">
                    <span className="flex items-center gap-1 text-[#8E929B]">
                      <Clock className="w-3 h-3" />
                      {timeStr}
                    </span>
                    <span>{cp.deviceName}</span>
                    <span className="text-[#E8913C]">0{cp.step} · {stepName}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    restoreCheckpoint(cp.id);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#15181E] hover:bg-white/[0.1] border border-white/[0.12] text-[#FAFAFA] text-xs font-medium transition-colors self-start sm:self-center flex-shrink-0"
                >
                  <RotateCcw className="w-3 h-3 text-[#E8913C]" />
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
