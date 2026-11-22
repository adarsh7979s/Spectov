// ========================================================
// Time-Travel & Operational Event Sourcing Modal
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { History, X, RotateCcw, Clock, ShieldCheck, Laptop, Tablet } from 'lucide-react';
import { STEP_NAMES } from '../engine/capture';

interface TimeMachineModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TimeMachineModal: React.FC<TimeMachineModalProps> = ({ isOpen, onClose }) => {
  const { checkpoints, restoreCheckpoint } = useOperationalState();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-slate-900 border border-slate-800 p-6 shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Time-Travel & Operational History Timeline
              </h2>
              <p className="text-xs text-slate-400">
                Every state mutation, formula recalculation, and crash-proof recovery checkpoint recorded.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Checkpoint Timeline List */}
        <div className="my-4 space-y-3 overflow-y-auto pr-1 flex-1">
          {checkpoints.map((cp, idx) => {
            const timeStr = new Date(cp.timestamp).toLocaleTimeString();
            const stepName = STEP_NAMES[cp.step] || `Stage ${cp.step}`;

            return (
              <div
                key={cp.id}
                className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  cp.isCrashRecoveryPoint
                    ? 'bg-rose-950/20 border-rose-500/40'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white font-mono">
                      {cp.label}
                    </span>
                    {cp.isCrashRecoveryPoint && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        Crash Hydration Point
                      </span>
                    )}
                    <span className="text-[10px] text-slate-500 font-mono">
                      v{cp.stateSnapshot.meta.version}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    {cp.description}
                  </p>

                  <div className="flex items-center gap-3 text-[10px] text-slate-500 font-mono pt-1">
                    <span className="flex items-center gap-1 text-slate-400">
                      <Clock className="w-3 h-3" />
                      {timeStr}
                    </span>
                    <span>Device: {cp.deviceName}</span>
                    <span className="text-indigo-400">Stage {cp.step} ({stepName})</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    restoreCheckpoint(cp.id);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-300 hover:text-white text-xs font-semibold transition-colors self-start sm:self-center"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Restore Here
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

