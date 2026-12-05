// ========================================================
// Real-Time Operational State Telemetry Inspector
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { Terminal, X, Copy, Check, Download } from 'lucide-react';

interface StateInspectorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const StateInspectorDrawer: React.FC<StateInspectorDrawerProps> = ({ isOpen, onClose }) => {
  const { state } = useOperationalState();
  const [copied, setCopied] = useState(false);
  const canExport = state.permissions.simulatedRestrictions.canExport;

  if (!isOpen) return null;

  const copyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(state, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadJson = () => {
    if (!canExport) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `statesync_snapshot_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-slate-950 border-l border-slate-800 p-6 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-5 h-5 text-emerald-400" />
          <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
            Operational State Telemetry
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={copyJson}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300"
            title="Copy JSON"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>
          <button
            onClick={downloadJson}
            disabled={!canExport}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed"
            title={canExport ? 'Download JSON Snapshot' : 'Export disabled for Viewer role'}
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Real-time Telemetry Metrics */}
      <div className="grid grid-cols-3 gap-2 my-4 flex-shrink-0">
        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
          <div className="text-[10px] text-slate-500 font-mono uppercase">Lamport Clock</div>
          <div className="text-base font-black font-mono text-indigo-400">{state.meta.lamportClock}</div>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
          <div className="text-[10px] text-slate-500 font-mono uppercase">Version</div>
          <div className="text-base font-black font-mono text-emerald-400">v{state.meta.version}</div>
        </div>
        <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-center">
          <div className="text-[10px] text-slate-500 font-mono uppercase">Uncommitted</div>
          <div className="text-base font-black font-mono text-amber-400">{state.unsavedWork.uncommittedEditsCount}</div>
        </div>
      </div>

      {/* JSON Viewer */}
      <div className="flex-1 overflow-auto p-4 rounded-xl bg-slate-900/90 border border-slate-800/80 font-mono text-xs text-indigo-200">
        <pre>{JSON.stringify(state, null, 2)}</pre>
      </div>
    </div>
  );
};

