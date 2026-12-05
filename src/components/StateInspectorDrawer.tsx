// ========================================================
// Real-Time Operational State Telemetry Inspector (Neural Noir)
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { SlidingCounter } from './MotionPrimitives';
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
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-xl bg-[#111111] border-l border-[#C8A97E]/30 p-6 shadow-2xl flex flex-col animate-spring-up">
      <div className="flex items-center justify-between pb-4 border-b border-[#C8A97E]/15 flex-shrink-0">
        <div className="flex items-center gap-2.5">
          <Terminal className="w-4 h-4 text-[#D4B483]" />
          <h2 className="text-xs font-bold text-[#F3EFEA] uppercase tracking-[0.12em] font-mono">
            Operational State Telemetry
          </h2>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={copyJson}
            className="btn-noir p-1.5 rounded-lg"
            title="Copy JSON"
          >
            {copied ? <Check className="w-4 h-4 text-[#4ADE80]" /> : <Copy className="w-4 h-4" />}
          </button>
          <button
            onClick={downloadJson}
            disabled={!canExport}
            className="btn-noir p-1.5 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
            title={canExport ? 'Download JSON Snapshot' : 'Export disabled for Viewer role'}
          >
            <Download className="w-4 h-4" />
          </button>
          <button
            onClick={onClose}
            className="btn-noir p-1.5 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-px bg-[#C8A97E]/15 border border-[#C8A97E]/20 rounded-xl overflow-hidden my-4 flex-shrink-0">
        <div className="p-3 bg-[#0A0A0A] text-center">
          <div className="text-[10px] text-[#8A857E] font-mono uppercase tracking-[0.1em]">Lamport</div>
          <div className="text-base font-bold text-[#F3EFEA] mt-0.5">
            <SlidingCounter value={state.meta.lamportClock} prefix="#" />
          </div>
        </div>
        <div className="p-3 bg-[#0A0A0A] text-center">
          <div className="text-[10px] text-[#8A857E] font-mono uppercase tracking-[0.1em]">Version</div>
          <div className="text-base font-bold text-[#4ADE80] mt-0.5">
            <SlidingCounter value={state.meta.version} prefix="v" />
          </div>
        </div>
        <div className="p-3 bg-[#0A0A0A] text-center">
          <div className="text-[10px] text-[#8A857E] font-mono uppercase tracking-[0.1em]">Uncommitted</div>
          <div className="text-base font-bold text-[#D4B483] mt-0.5">
            <SlidingCounter value={state.unsavedWork.uncommittedEditsCount} />
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 rounded-xl bg-[#0A0A0A] border border-[#C8A97E]/20 font-mono text-xs text-[#F3EFEA]">
        <pre>{JSON.stringify(state, null, 2)}</pre>
      </div>
    </div>
  );
};
