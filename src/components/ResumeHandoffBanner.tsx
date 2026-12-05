// ========================================================
// Contextual Handoff & Resume Banner (Neural Noir)
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { Laptop, Tablet, Smartphone, ArrowRight, Clock, CheckCircle2, X, ChevronRight } from 'lucide-react';

export const ResumeHandoffBanner: React.FC = () => {
  const { handoffNotice, acceptHandoff, dismissHandoff } = useOperationalState();
  const [isExpanded, setIsExpanded] = useState(false);

  if (!handoffNotice) return null;

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'mobile':
        return <Smartphone className="w-4 h-4 text-[#4ADE80]" />;
      case 'tablet':
        return <Tablet className="w-4 h-4 text-[#D4B483]" />;
      default:
        return <Laptop className="w-4 h-4 text-[#F3EFEA]" />;
    }
  };

  const timeAgoStr = () => {
    const elapsed = Math.round((Date.now() - handoffNotice.fromDevice.lastActive) / 1000);
    if (elapsed < 60) return `${Math.max(1, elapsed)}s ago`;
    if (elapsed < 3600) return `${Math.round(elapsed / 60)}m ago`;
    if (elapsed < 86400) return `${Math.round(elapsed / 3600)}h ago`;
    return `${Math.round(elapsed / 86400)}d ago`;
  };

  return (
    <div className="fixed top-16 inset-x-4 md:inset-x-auto md:right-6 md:max-w-xl z-50 animate-spring-up">
      <div className="relative overflow-hidden rounded-xl bg-[#111111] border border-[#C8A97E]/30 p-5 shadow-2xl">
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-[#D4B483]" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-[#0A0A0A] border border-[#C8A97E]/25 flex-shrink-0">
              {getDeviceIcon(handoffNotice.fromDevice.deviceType)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#D4B483]/15 text-[10px] font-mono font-semibold uppercase tracking-[0.08em] text-[#D4B483] border border-[#D4B483]/30">
                  State Reconstructed
                </span>
                <span className="text-[11px] font-mono text-[#8A857E] flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {timeAgoStr()}
                </span>
              </div>

              <h3 className="text-sm font-display font-bold text-[#F3EFEA] mt-1.5 leading-snug">
                {handoffNotice.headline}
              </h3>
              <p className="text-xs text-[#8A857E] mt-0.5">
                {handoffNotice.subheadline}
              </p>
            </div>
          </div>

          <button
            onClick={dismissHandoff}
            className="text-[#8A857E] hover:text-[#F3EFEA] p-1 rounded-lg hover:bg-[#171614] transition-colors"
            title="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-3.5 pt-3 border-t border-[#C8A97E]/15">
          <div className="flex items-center justify-between text-[11px] font-mono text-[#8A857E] mb-2">
            <span>CAPTURED TRACE</span>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-[#D4B483] hover:underline flex items-center gap-1 font-semibold"
            >
              {isExpanded ? 'Collapse' : `All ${handoffNotice.details.length} items`}
              <ChevronRight className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
            </button>
          </div>

          <ul className="space-y-1.5 text-xs">
            {(isExpanded ? handoffNotice.details : handoffNotice.details.slice(0, 3)).map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#4ADE80] mt-0.5 flex-shrink-0" />
                <span className="font-mono text-[11px] text-[#F3EFEA]">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 pt-3 border-t border-[#C8A97E]/15 flex items-center justify-end gap-2">
          <button
            onClick={dismissHandoff}
            className="btn-noir px-3 py-1.5 rounded-lg text-xs font-medium"
          >
            Keep Clean Slate
          </button>
          <button
            onClick={acceptHandoff}
            className="btn-champagne flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold"
          >
            Resume Exactly Here
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
