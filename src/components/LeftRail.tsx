// ========================================================
// Slim Left Architectural Icon Rail (56px)
// ========================================================
import React from 'react';
import { useOperationalState } from '../engine/StateContext';
import { QrCode, History, Terminal, Flame } from 'lucide-react';

export const STAGE_META = [
  { id: 1, code: '01', title: 'Data Connect' },
  { id: 2, code: '02', title: 'Scratchpad' },
  { id: 3, code: '03', title: 'Canvas Studio' },
  { id: 4, code: '04', title: 'Automations' },
  { id: 5, code: '05', title: 'Review & Deploy' }
];

interface LeftRailProps {
  onOpenQR: () => void;
  onOpenHistory: () => void;
  onOpenInspector: () => void;
  onOpenCommand: () => void;
}

export const LeftRail: React.FC<LeftRailProps> = ({
  onOpenQR,
  onOpenHistory,
  onOpenInspector,
  onOpenCommand
}) => {
  const { state, updateState } = useOperationalState();
  const currentStep = state.workflow.currentStep;

  const handleStepClick = (stepId: number) => {
    updateState(prev => {
      prev.workflow.currentStep = stepId;
      prev.navigation.activeView = 'dashboard_designer';
      if (!prev.workflow.completedSteps.includes(currentStep)) {
        prev.workflow.completedSteps.push(currentStep);
      }
      prev.workflow.lastStepChangeAt = Date.now();
      return prev;
    }, `Navigated to Stage ${stepId}: ${STAGE_META[stepId - 1].title}`, 'workflow.currentStep');
  };

  return (
    <aside className="w-full sm:w-14 sm:sticky sm:top-0 sm:h-screen bg-[#F7F7F5] border-b sm:border-b-0 sm:border-r border-[#141414]/[0.11] flex sm:flex-col items-center justify-between px-3 py-2 sm:py-3.5 sm:px-0 flex-shrink-0 z-30">
      {/* Top Minimal Geometric Mark */}
      <button
        onClick={() => handleStepClick(3)}
        title="StateSync Web (SNH-WD-01)"
        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#ECECE8] transition-colors flex-shrink-0"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <path d="M3 4.5C3 3.67 3.67 3 4.5 3H10V10H3V4.5Z" fill="#141414" />
          <path d="M10 10H17V15.5C17 16.33 16.33 17 15.5 17H10V10Z" fill="#1351AA" />
        </svg>
      </button>

      {/* 01-05 Stage Index Rail */}
      <nav aria-label="Workflow stages" className="flex sm:flex-col items-center gap-1 sm:gap-1.5">
        {STAGE_META.map(stage => {
          const isActive = state.navigation.activeView === 'dashboard_designer' && currentStep === stage.id;
          const isDirty =
            (stage.id === 2 && state.temporaryCalculations.formulas.some(f => f.isDirty)) ||
            (stage.id === 3 && state.unsavedWork.widgets.some(w => w.isDraft)) ||
            (stage.id === 4 && Boolean(state.unsavedWork.dirtyFields['automations'])) ||
            (stage.id === 1 && Boolean(state.unsavedWork.dirtyFields['data_schema']));

          return (
            <button
              key={stage.id}
              onClick={() => handleStepClick(stage.id)}
              title={`Stage ${stage.code}: ${stage.title}`}
              className={`relative w-10 sm:w-14 h-9 flex items-center justify-center font-mono text-xs transition-colors ${
                isActive
                  ? 'text-[#1351AA] font-bold bg-[#1351AA]/[0.06] sm:bg-transparent'
                  : 'text-[#73736D] hover:text-[#141414] hover:bg-[#ECECE8]/70'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="hidden sm:block absolute left-0 top-1.5 bottom-1.5 w-[2.5px] rounded-r bg-[#1351AA]"
                />
              )}
              <span>{stage.code}</span>
              {isDirty && (
                <span
                  title="Unsaved draft edits"
                  className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-[#D97706]"
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Utility Actions */}
      <div className="flex sm:flex-col items-center gap-1">
        <button
          onClick={onOpenCommand}
          title="Chaos & Command Palette (⌘K)"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#73736D] hover:text-[#1351AA] hover:bg-[#ECECE8] transition-colors"
        >
          <Flame className="w-4 h-4" />
        </button>
        <button
          onClick={onOpenQR}
          title="QR Code & Device Pairing"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#73736D] hover:text-[#141414] hover:bg-[#ECECE8] transition-colors"
        >
          <QrCode className="w-4 h-4" />
        </button>
        <button
          onClick={onOpenHistory}
          title="Time Machine Checkpoints"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#73736D] hover:text-[#141414] hover:bg-[#ECECE8] transition-colors"
        >
          <History className="w-4 h-4" />
        </button>
        <button
          onClick={onOpenInspector}
          title="Operational State Inspector"
          className="w-9 h-9 rounded-lg flex items-center justify-center text-[#73736D] hover:text-[#141414] hover:bg-[#ECECE8] transition-colors"
        >
          <Terminal className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
};
