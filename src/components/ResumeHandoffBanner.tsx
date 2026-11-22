// ========================================================
// Contextual Handoff & Resume Banner / Modal
// Solves: "You were editing this dashboard, at this exact workflow stage, with these unsaved changes."
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { 
  Laptop, 
  Tablet, 
  Smartphone, 
  ArrowRight, 
  Sparkles, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  X, 
  ChevronRight,
  Maximize2
} from 'lucide-react';

export const ResumeHandoffBanner: React.FC = () => {
  const { handoffNotice, acceptHandoff, dismissHandoff } = useOperationalState();
  const [isExpanded, setIsExpanded] = useState(false);

  if (!handoffNotice) return null;

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'mobile': return <Smartphone className="w-5 h-5 text-emerald-400" />;
      case 'tablet': return <Tablet className="w-5 h-5 text-indigo-400" />;
      default: return <Laptop className="w-5 h-5 text-sky-400" />;
    }
  };

  const timeAgoStr = () => {
    const elapsed = Math.round((Date.now() - handoffNotice.fromDevice.lastActive) / 1000);
    if (elapsed < 60) return `${Math.max(1, elapsed)}s ago`;
    if (elapsed < 3600) return `${Math.round(elapsed / 60)}m ago`;
    return `${Math.round(elapsed / 3600)}h ago`;
  };

  return (
    <div className="fixed top-16 inset-x-4 md:inset-x-auto md:right-8 md:max-w-2xl z-50 animate-in fade-in slide-in-from-top-6 duration-300">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900/95 via-indigo-950/90 to-slate-900/95 border border-indigo-500/40 p-5 shadow-2xl backdrop-blur-xl glow-card">
        {/* Glow indicator line */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-400 via-indigo-500 to-purple-500" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 flex-shrink-0">
              {getDeviceIcon(handoffNotice.fromDevice.deviceType)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  <Sparkles className="w-3 h-3 text-indigo-400 animate-spin" />
                  Cross-Device State Reconstructed
                </span>
                <span className="text-xs text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {timeAgoStr()}
                </span>
              </div>
              
              <h3 className="text-base font-bold text-white mt-1.5 leading-snug">
                {handoffNotice.headline}
              </h3>
              <p className="text-sm text-slate-300 mt-0.5">
                {handoffNotice.subheadline}
              </p>
            </div>
          </div>

          <button
            onClick={dismissHandoff}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800/60 transition-colors"
            title="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Detailed Operational Context Checklist */}
        <div className="mt-3.5 pt-3 border-t border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium mb-2">
            <span>Operational State Snapshot:</span>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
            >
              {isExpanded ? 'Collapse' : `View all ${handoffNotice.details.length} details`}
              <ChevronRight className={`w-3.5 h-3.5 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
            </button>
          </div>

          <ul className="space-y-1.5 text-xs text-slate-300">
            {(isExpanded ? handoffNotice.details : handoffNotice.details.slice(0, 3)).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                <span className="font-mono text-slate-200">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Controls */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-end gap-2.5">
          <button
            onClick={dismissHandoff}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            Keep Clean Slate
          </button>
          <button
            onClick={acceptHandoff}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Maximize2 className="w-3.5 h-3.5" />
            Resume Operational State Exactly Here
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};

