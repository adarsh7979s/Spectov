// ========================================================
// Interactive 3-Way Conflict Resolution Modal (Neural Noir)
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { GitFork, Check, Laptop, Tablet, ShieldAlert, Sparkles } from 'lucide-react';

export const ConflictModal: React.FC = () => {
  const { conflicts, resolveConflict } = useOperationalState();

  if (conflicts.length === 0) return null;

  const activeConflict = conflicts[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-spring-up">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-xl bg-[#111111] border border-[#C8A97E]/30 p-6 shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#D4B483]" />

        <div className="flex items-center justify-between pb-4 border-b border-[#C8A97E]/15">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#D4B483]/10 text-[#D4B483] border border-[#D4B483]/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-base font-bold text-[#F3EFEA]">
                  Concurrent Operational Conflict
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#D4B483]/15 text-[#E8D5B7] border border-[#D4B483]/30">
                  {conflicts.length} PENDING
                </span>
              </div>
              <p className="text-xs text-[#8A857E] mt-0.5">
                Both devices mutated state while offline. Select reconciliation strategy:
              </p>
            </div>
          </div>
        </div>

        <div className="my-4 px-3.5 py-2.5 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/15 flex items-center justify-between">
          <span className="text-[11px] font-mono text-[#8A857E] uppercase tracking-[0.1em]">
            Target Field
          </span>
          <span className="text-xs font-mono font-semibold text-[#D4B483]">
            {activeConflict.fieldLabel} ({activeConflict.path})
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-5">
          {/* Local */}
          <div className="p-4 rounded-xl bg-[#0A0A0A] border border-[#C8A97E]/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[#F3EFEA]">
                  <Laptop className="w-4 h-4 text-[#8A857E]" />
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em]">
                    Local Device
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#8A857E]">
                  {new Date(activeConflict.localDevice.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-xs text-[#8A857E] mb-2.5">
                {activeConflict.localDevice.name}
              </p>

              <div className="p-3 rounded-lg bg-[#141312] border border-[#C8A97E]/10 font-mono text-xs text-[#F3EFEA] break-words">
                {typeof activeConflict.localValue === 'object'
                  ? JSON.stringify(activeConflict.localValue, null, 2)
                  : String(activeConflict.localValue)}
              </div>
            </div>

            <button
              onClick={() => resolveConflict(activeConflict.id, 'keep_local')}
              className="btn-noir mt-4 w-full py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Keep Local Changes
            </button>
          </div>

          {/* Remote */}
          <div className="p-4 rounded-xl bg-[#0A0A0A] border border-[#D4B483]/40 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[#D4B483]">
                  <Tablet className="w-4 h-4" />
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.08em]">
                    Remote Device
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#8A857E]">
                  {new Date(activeConflict.remoteDevice.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-xs text-[#8A857E] mb-2.5">
                {activeConflict.remoteDevice.name}
              </p>

              <div className="p-3 rounded-lg bg-[#141312] border border-[#C8A97E]/10 font-mono text-xs text-[#E8D5B7] break-words">
                {typeof activeConflict.remoteValue === 'object'
                  ? JSON.stringify(activeConflict.remoteValue, null, 2)
                  : String(activeConflict.remoteValue)}
              </div>
            </div>

            <button
              onClick={() => resolveConflict(activeConflict.id, 'keep_remote')}
              className="mt-4 w-full py-2 px-3 rounded-lg text-xs font-semibold bg-[#22C55E]/10 hover:bg-[#22C55E]/20 text-[#4ADE80] border border-[#22C55E]/30 transition-colors flex items-center justify-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Accept Remote Changes
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-[#C8A97E]/15 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={() => resolveConflict(activeConflict.id, 'fork')}
            className="btn-noir flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium"
          >
            <GitFork className="w-3.5 h-3.5 text-[#D4B483]" />
            Fork Alternate Branch
          </button>

          <button
            onClick={() => resolveConflict(activeConflict.id, 'merge_both')}
            className="btn-champagne flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Smart 3-Way CRDT Auto-Merge
          </button>
        </div>
      </div>
    </div>
  );
};
