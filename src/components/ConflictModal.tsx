// ========================================================
// Interactive 3-Way Conflict Resolution Modal
// Solves: Conflict resolution across concurrent offline/online edits
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { 
  GitMerge, 
  GitFork, 
  Check, 
  AlertTriangle, 
  Laptop, 
  Tablet, 
  ArrowRight, 
  ShieldAlert,
  Sparkles
} from 'lucide-react';

export const ConflictModal: React.FC = () => {
  const { conflicts, resolveConflict } = useOperationalState();

  if (conflicts.length === 0) return null;

  const activeConflict = conflicts[0]; // Resolve first conflict in queue

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-slate-900 border border-amber-500/40 p-6 shadow-2xl">
        {/* Glow Header */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />

        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white">
                  Concurrent Operational Conflict Detected
                </h2>
                <span className="px-2 py-0.5 rounded text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {conflicts.length} Pending
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Both devices made edits while disconnected. Choose how to reconcile the state:
              </p>
            </div>
          </div>
        </div>

        {/* Conflicting Field Banner */}
        <div className="my-4 p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Conflict Target:
          </span>
          <span className="text-xs font-mono font-bold text-amber-300 px-2.5 py-1 rounded bg-amber-950/40 border border-amber-500/30">
            {activeConflict.fieldLabel} ({activeConflict.path})
          </span>
        </div>

        {/* 3-Way Side-by-Side Diff Comparison */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-5">
          {/* Local Device Option */}
          <div className="p-4 rounded-xl bg-slate-800/40 border border-indigo-500/30 relative flex flex-col justify-between hover:border-indigo-500/60 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-indigo-400">
                  <Laptop className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Local Device (This Machine)
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">
                  {new Date(activeConflict.localDevice.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-2 font-medium">
                {activeConflict.localDevice.name}
              </p>

              <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-700/80 font-mono text-sm text-indigo-200 break-words">
                {typeof activeConflict.localValue === 'object'
                  ? JSON.stringify(activeConflict.localValue, null, 2)
                  : String(activeConflict.localValue)}
              </div>
            </div>

            <button
              onClick={() => resolveConflict(activeConflict.id, 'keep_local')}
              className="mt-4 w-full py-2 px-3 rounded-lg text-xs font-semibold bg-indigo-600/30 hover:bg-indigo-600 text-indigo-200 hover:text-white border border-indigo-500/40 transition-all flex items-center justify-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Keep Local Changes
            </button>
          </div>

          {/* Remote Device Option */}
          <div className="p-4 rounded-xl bg-slate-800/40 border border-emerald-500/30 relative flex flex-col justify-between hover:border-emerald-500/60 transition-colors">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Tablet className="w-4 h-4" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Remote Device
                  </span>
                </div>
                <span className="text-[10px] text-slate-400">
                  {new Date(activeConflict.remoteDevice.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <p className="text-xs text-slate-400 mb-2 font-medium">
                {activeConflict.remoteDevice.name}
              </p>

              <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-700/80 font-mono text-sm text-emerald-200 break-words">
                {typeof activeConflict.remoteValue === 'object'
                  ? JSON.stringify(activeConflict.remoteValue, null, 2)
                  : String(activeConflict.remoteValue)}
              </div>
            </div>

            <button
              onClick={() => resolveConflict(activeConflict.id, 'keep_remote')}
              className="mt-4 w-full py-2 px-3 rounded-lg text-xs font-semibold bg-emerald-600/30 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/40 transition-all flex items-center justify-center gap-1.5"
            >
              <Check className="w-3.5 h-3.5" />
              Accept Remote Changes
            </button>
          </div>
        </div>

        {/* Advanced Smart Resolution Options */}
        <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => resolveConflict(activeConflict.id, 'fork')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 transition-colors"
            >
              <GitFork className="w-3.5 h-3.5 text-purple-400" />
              Fork as Alternate Branch
            </button>
          </div>

          <button
            onClick={() => resolveConflict(activeConflict.id, 'merge_both')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-amber-600 via-orange-600 to-indigo-600 hover:opacity-95 shadow-lg shadow-orange-600/20 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Smart 3-Way CRDT Auto-Merge (Preserve Both)
          </button>
        </div>
      </div>
    </div>
  );
};

