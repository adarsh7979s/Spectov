// ========================================================
// Right 35% Collapsible Live Continuity Rail (Concept 3)
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { STEP_NAMES } from '../engine/capture';
import { buildMagicResumeUrl } from '../engine/portableState';
import { ChevronUp, ChevronDown, ChevronLeft, History, Terminal, Link2, Check, RotateCcw } from 'lucide-react';

interface LiveContinuityPanelProps {
  onOpenHistory: () => void;
  onOpenInspector: () => void;
}

function formatRelative(ts: number): string {
  const diffSec = Math.max(1, Math.round((Date.now() - ts) / 1000));
  if (diffSec < 60) return `${diffSec}s ago`;
  if (diffSec < 3600) return `${Math.round(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.round(diffSec / 3600)}h ago`;
  return `${Math.round(diffSec / 86400)}d ago`;
}

export const LiveContinuityPanel: React.FC<LiveContinuityPanelProps> = ({
  onOpenHistory,
  onOpenInspector
}) => {
  const {
    state,
    currentDevice,
    checkpoints,
    handoffNotice,
    acceptHandoff,
    restoreCheckpoint,
    triggerResurrectionReplay
  } = useOperationalState();

  const [collapsed, setCollapsed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const shortDevice = currentDevice.deviceName.split(' (')[0];
  const stepName = STEP_NAMES[state.workflow.currentStep] || `Stage ${state.workflow.currentStep}`;

  const summaryText = handoffNotice
    ? `${handoffNotice.headline}. ${handoffNotice.subheadline}`
    : `You were editing Stage ${state.workflow.currentStep} on ${shortDevice} · ${state.unsavedWork.uncommittedEditsCount} drafts unsaved`;

  const handleResume = () => {
    if (handoffNotice) {
      acceptHandoff();
    } else {
      triggerResurrectionReplay();
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(buildMagicResumeUrl(state));
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <aside
      className={`border-t lg:border-t-0 lg:border-l border-[#C8A97E]/20 bg-[#0B0B0A] flex-shrink-0 flex flex-col transition-all duration-200 ${
        collapsed
          ? 'w-full lg:w-12'
          : 'w-full lg:w-[35%] lg:min-w-[330px] lg:max-w-[460px]'
      }`}
    >
      {/* Header Row */}
      <div className={`py-4 flex items-center ${collapsed ? 'px-5 lg:px-0 lg:flex-col lg:gap-4' : 'px-5 justify-between'}`}>
        <h2
          className={`font-display text-sm font-semibold text-[#F3EFEA] tracking-[-0.01em] ${
            collapsed ? 'lg:[writing-mode:vertical-rl] lg:rotate-180 lg:text-xs lg:text-[#8A857E]' : ''
          }`}
        >
          Live Continuity
        </h2>
        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? 'Expand Live Continuity' : 'Collapse Live Continuity'}
          className="p-1 rounded text-[#8A857E] hover:text-[#F3EFEA] transition-colors"
        >
          {collapsed ? (
            <>
              <ChevronDown className="w-4 h-4 lg:hidden" />
              <ChevronLeft className="w-4 h-4 hidden lg:block" />
            </>
          ) : (
            <ChevronUp className="w-4 h-4" />
          )}
        </button>
      </div>

      {!collapsed && (
        <div className="px-5 pb-5 flex-1 flex flex-col justify-between gap-5 animate-spring-up">
          <div className="space-y-6">
            {/* Hero Natural-Language Context Box + Champagne Resume CTA */}
            <div className="rounded-xl border border-[#C8A97E]/35 bg-[#12110F] p-4 space-y-3.5">
              <div className="flex items-center justify-between font-mono text-[10px] text-[#D4B483] uppercase tracking-[0.12em]">
                <span>{handoffNotice ? 'HANDOFF DETECTED' : `STAGE 0${state.workflow.currentStep} · ${stepName}`}</span>
                <span>v{state.meta.version}</span>
              </div>

              <p className="text-xs leading-relaxed text-[#F3EFEA]">
                {summaryText}
              </p>

              <button
                onClick={handleResume}
                className="btn-champagne w-full py-2 rounded-lg text-xs font-semibold tracking-[0.01em]"
              >
                Resume
              </button>
            </div>

            {/* Compact Vertical Timeline */}
            <div className="relative pl-4 space-y-4">
              <div
                aria-hidden="true"
                className="absolute left-[5px] top-1.5 bottom-2 w-px bg-[#C8A97E]/20"
              />

              {checkpoints.slice(0, 5).map((cp, idx) => {
                const isRecent = idx < 2 || cp.isCrashRecoveryPoint;
                return (
                  <div
                    key={cp.id}
                    className="group relative flex items-start justify-between gap-2 text-xs"
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute -left-4 top-1.5 w-2.5 h-2.5 rounded-full border ${
                        isRecent
                          ? 'bg-[#D4B483] border-[#E8D5B7]'
                          : 'bg-[#2A2723] border-[#524C44]'
                      }`}
                    />

                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-[#E5DFD5] truncate">
                        {cp.label}
                      </div>
                      <div className="text-[10px] font-mono text-[#8A857E] truncate">
                        {cp.deviceName.split(' (')[0]} — {formatRelative(cp.timestamp)}
                      </div>
                    </div>

                    <button
                      onClick={() => restoreCheckpoint(cp.id)}
                      title="Restore this checkpoint"
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-[#8A857E] hover:text-[#D4B483] transition-opacity flex-shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Subtle Bottom Tool Actions */}
          <div className="pt-3 border-t border-[#C8A97E]/15 flex items-center justify-between gap-2 text-[11px] font-mono text-[#8A857E]">
            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1 hover:text-[#D4B483] transition-colors"
              title="Copy Magic Resume Link"
            >
              {copiedLink ? <Check className="w-3 h-3 text-[#22C55E]" /> : <Link2 className="w-3 h-3" />}
              <span>{copiedLink ? 'Copied' : 'Magic Link'}</span>
            </button>

            <button
              onClick={onOpenHistory}
              className="flex items-center gap-1 hover:text-[#D4B483] transition-colors"
              title="Open Full Time Machine"
            >
              <History className="w-3 h-3" />
              <span>History</span>
            </button>

            <button
              onClick={onOpenInspector}
              className="flex items-center gap-1 hover:text-[#D4B483] transition-colors"
              title="Inspect Raw JSON State"
            >
              <Terminal className="w-3 h-3" />
              <span>JSON</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
