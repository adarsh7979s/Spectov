// ========================================================
// Interactive 3-Way Conflict Resolution Modal
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { GitFork, Check, Laptop, Tablet, ShieldAlert, Sparkles } from 'lucide-react';

export const ConflictModal: React.FC = () => {
  const { conflicts, resolveConflict } = useOperationalState();

  if (conflicts.length === 0) return null;

  const activeConflict = conflicts[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#07080A]/85 backdrop-blur-md animate-spring-up">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-xl bg-[#0E1014] border border-white/[0.16] p-6 shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#FF5A3A] via-[#E8913C] to-[#F5B87A]" />

        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#E8913C]/10 text-[#E8913C] border border-[#E8913C]/30">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-base font-bold text-[#FAFAFA]">
                  Concurrent Operational Conflict
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#E8913C]/15 text-[#E8913C] border border-[#E8913C]/30">
                  {conflicts.length} PENDING
                </span>
              </div>
              <p className="text-xs text-[#8E929B] mt-0.5">
                Both devices mutated state while offline. Select reconciliation strategy:
              </p>
            </div>
          </div>
        </div>

        {/* Target Path */}
        <div className="my-4 px-3.5 py-2.5 rounded-lg bg-[#07080A] border border-white/[0.08] flex items-center justify-between">
          <span className="text-[11px] font-mono text-[#8E929B] uppercase tracking-[0.12em]">
            Target Field
          </span>
          <span className="text-xs font-mono font-semibold text-[#E8913C]">
            {activeConflict.fieldLabel} ({activeConflict.path})
          </span>
        </div>

        {/* Side-by-Side Diff */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-5">
          {/* Local */}
          <div className="p-4 rounded-xl bg-[#07080A] border border-white/[0.1] flex flex-col justify-between hover:border-white/[0.22] transition-colors">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[#FAFAFA]">
                  <Laptop className="w-4 h-4 text-[#8E929B]" />
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.1em]">
                    Local Device
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#8E929B]">
                  {new Date(activeConflict.localDevice.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-xs text-[#8E929B] mb-2.5">
                {activeConflict.localDevice.name}
              </p>

              <div className="p-3 rounded-lg bg-[#0E1014] border border-white/[0.08] font-mono text-xs text-[#FAFAFA] break-words">
                {typeof activeConflict.localValue === 'object'
                  ? JSON.stringify(activeConflict.localValue, null, 2)
                  : String(activeConflict.localValue)}
              </div>
            </div>

            <button
              onClick={() => resolveConflict(activeConflict.id, 'keep_local')}
              className="mt-4 w-full py-2 px-3 rounded-lg text-xs font-semibold bg-[#15181E] hover:bg-white/[0.08] text-[#FAFAFA] border border-white/[0.14] transition-colors flex items-center justify-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Keep Local Changes
            </button>
          </div>

          {/* Remote */}
          <div className="p-4 rounded-xl bg-[#07080A] border border-[#E8913C]/35 flex flex-col justify-between hover:border-[#E8913C]/65 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-[#E8913C]">
                  <Tablet className="w-4 h-4" />
                  <span className="text-[11px] font-mono font-semibold uppercase tracking-[0.1em]">
                    Remote Device
                  </span>
                </div>
                <span className="text-[10px] font-mono text-[#8E929B]">
                  {new Date(activeConflict.remoteDevice.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-xs text-[#8E929B] mb-2.5">
                {activeConflict.remoteDevice.name}
              </p>

              <div className="p-3 rounded-lg bg-[#0E1014] border border-white/[0.08] font-mono text-xs text-[#F5B87A] break-words">
                {typeof activeConflict.remoteValue === 'object'
                  ? JSON.stringify(activeConflict.remoteValue, null, 2)
                  : String(activeConflict.remoteValue)}
              </div>
            </div>

            <button
              onClick={() => resolveConflict(activeConflict.id, 'keep_remote')}
              className="mt-4 w-full py-2 px-3 rounded-lg text-xs font-semibold bg-[#22C55E]/15 hover:bg-[#22C55E]/25 text-[#22C55E] border border-[#22C55E]/35 transition-colors flex items-center justify-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Accept Remote Changes
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            onClick={() => resolveConflict(activeConflict.id, 'fork')}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA] bg-[#15181E] border border-white/[0.08] hover:border-white/[0.2] transition-colors"
          >
            <GitFork className="w-3.5 h-3.5 text-[#E8913C]" />
            Fork Alternate Branch
          </button>

          <button
            onClick={() => resolveConflict(activeConflict.id, 'merge_both')}
            className="btn-keycap flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Smart 3-Way CRDT Auto-Merge
          </button>
        </div>
      </div>
    </div>
  );
};
