// ========================================================
// Interactive 3-Way Conflict Resolution Modal (Light Stone)
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { GitFork, Check, Laptop, Tablet, ShieldAlert, Sparkles } from 'lucide-react';

export const ConflictModal: React.FC = () => {
  const { conflicts, resolveConflict } = useOperationalState();

  if (conflicts.length === 0) return null;

  const activeConflict = conflicts[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/40 backdrop-blur-sm animate-spring-up">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-xl bg-[#F7F7F5] border border-[#141414]/[0.16] p-6 shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-[3px] bg-[#1351AA]" />

        <div className="flex items-center justify-between pb-4 border-b border-[#141414]/[0.1]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#D97706]/10 text-[#B45309] border border-[#D97706]/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-base font-bold text-[#141414]">
                  Concurrent Operational Conflict
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#D97706]/10 text-[#B45309] border border-[#D97706]/25">
                  {conflicts.length} PENDING
                </span>
              </div>
              <p className="text-xs text-[#6B6B66] mt-0.5">
                Both devices mutated state while offline. Select reconciliation strategy:
              </p>
            </div>
          </div>
        </div>

        <div className="my-4 px-3.5 py-2.5 rounded-lg bg-white border border-[#141414]/[0.1] flex items-center justify-between">
          <span className="text-[11px] font-mono text-[#73736D] uppercase tracking-[0.1em]">
            Target Field
          </span>
          <span className="text-xs font-mono font-semibold text-[#1351AA]">
            {activeConflict.fieldLabel} ({activeConflict.path})
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-5">
          {/* Local */}
          <div className="p-4 rounded-xl bg-white border border-[#141414]/[0.12] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[#141414]">
                  <Laptop className="w-4 h-4 text-[#73736D]" />
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em]">
                    Local Device
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#73736D]">
                  {new Date(activeConflict.localDevice.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-xs text-[#6B6B66] mb-2.5">
                {activeConflict.localDevice.name}
              </p>

              <div className="p-3 rounded-lg bg-[#F7F7F5] border border-[#141414]/[0.08] font-mono text-xs text-[#141414] break-words">
                {typeof activeConflict.localValue === 'object'
                  ? JSON.stringify(activeConflict.localValue, null, 2)
                  : String(activeConflict.localValue)}
              </div>
            </div>

            <button
              onClick={() => resolveConflict(activeConflict.id, 'keep_local')}
              className="btn-paper mt-4 w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Keep Local Changes
            </button>
          </div>

          {/* Remote */}
          <div className="p-4 rounded-xl bg-white border border-[#1351AA]/35 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[#1351AA]">
                  <Tablet className="w-4 h-4" />
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em]">
                    Remote Device
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#73736D]">
                  {new Date(activeConflict.remoteDevice.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-xs text-[#6B6B66] mb-2.5">
                {activeConflict.remoteDevice.name}
              </p>

              <div className="p-3 rounded-lg bg-[#F7F7F5] border border-[#141414]/[0.08] font-mono text-xs text-[#1351AA] break-words">
                {typeof activeConflict.remoteValue === 'object'
                  ? JSON.stringify(activeConflict.remoteValue, null, 2)
                  : String(activeConflict.remoteValue)}
              </div>
            </div>

            <button
              onClick={() => resolveConflict(activeConflict.id, 'keep_remote')}
              className="mt-4 w-full py-2 px-3 rounded-lg text-xs font-semibold bg-[#16A34A]/10 hover:bg-[#16A34A]/20 text-[#15803D] border border-[#16A34A]/35 transition-colors flex items-center justify-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Accept Remote Changes
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[#141414]/[0.1] flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={() => resolveConflict(activeConflict.id, 'fork')}
            className="btn-paper flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium"
          >
            <GitFork className="w-3.5 h-3.5 text-[#1351AA]" />
            Fork Alternate Branch
          </button>

          <button
            onClick={() => resolveConflict(activeConflict.id, 'merge_both')}
            className="btn-cobalt flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Smart 3-Way CRDT Auto-Merge
          </button>
        </div>
      </div>
    </div>
  );
};
