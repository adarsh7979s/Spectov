// ========================================================
// StateSync Web - Main Application Root (Concept 1 Layout)
// ========================================================
import React, { useEffect, useState } from 'react';
import { StateProvider, useOperationalState } from './engine/StateContext';
import { LeftRail } from './components/LeftRail';
import { Header } from './components/Header';
import { CommandPaletteModal } from './components/CommandPaletteModal';
import { ResumeHandoffBanner } from './components/ResumeHandoffBanner';
import { ConflictModal } from './components/ConflictModal';
import { DeviceHandoffModal } from './components/DeviceHandoffModal';
import { TimeMachineModal } from './components/TimeMachineModal';
import { StateInspectorDrawer } from './components/StateInspectorDrawer';
import { DualDeviceSimulator } from './components/DualDeviceSimulator';
import { ResurrectionSpotlight } from './components/ResurrectionSpotlight';
import { SectionIndex } from './components/MotionPrimitives';

// Stage Views
import { Stage1DataConnect } from './components/stages/Stage1DataConnect';
import { Stage2MetricsScratchpad } from './components/stages/Stage2MetricsScratchpad';
import { Stage3CanvasStudio } from './components/stages/Stage3CanvasStudio';
import { Stage4Automations } from './components/stages/Stage4Automations';
import { Stage5ReviewDeploy } from './components/stages/Stage5ReviewDeploy';

const MainLayout: React.FC = () => {
  const { state, checkpoints, isDualSimulator, updatePath } = useOperationalState();
  const [isQROpen, setIsQROpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  // Global Cmd+K / Ctrl+K shortcut to open Command & Chaos palette
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const renderActiveStage = () => {
    if (state.navigation.activeView === 'data_preview') {
      return <Stage1DataConnect />;
    }

    if (state.navigation.activeView === 'audit_log') {
      return (
        <div className="max-w-5xl mx-auto p-6 sm:p-8 space-y-5 animate-spring-up">
          <SectionIndex
            index="AUDIT"
            label="Causal Operational Event Log"
            rightSlot={
              <button
                onClick={() => updatePath('navigation.activeView', 'dashboard_designer', 'Returned to Studio Designer')}
                className="btn-cobalt px-3 py-1.5 rounded-lg text-xs font-semibold"
              >
                Back to Studio
              </button>
            }
          />
          <p className="text-xs font-mono text-[#73736D]">
            navigation.activeView = audit_log · {checkpoints.length} persisted checkpoints
          </p>
          <div className="rounded-xl paper-card divide-y divide-[#141414]/[0.08] overflow-hidden">
            {checkpoints.slice(0, 15).map(cp => (
              <div
                key={cp.id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-white transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#ECECE8] text-[#1351AA] border border-[#141414]/[0.1] font-semibold">
                    0{cp.step}
                  </span>
                  <span className="font-semibold text-[#141414]">{cp.label}</span>
                  <span className="text-[#73736D] font-mono text-[11px]">{cp.description}</span>
                </div>
                <div className="font-mono text-[11px] text-[#73736D] whitespace-nowrap">
                  {cp.deviceName} · {new Date(cp.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    switch (state.workflow.currentStep) {
      case 1:
        return <Stage1DataConnect />;
      case 2:
        return <Stage2MetricsScratchpad />;
      case 3:
        return <Stage3CanvasStudio />;
      case 4:
        return <Stage4Automations />;
      case 5:
        return <Stage5ReviewDeploy />;
      default:
        return <Stage3CanvasStudio />;
    }
  };

  return (
    <div className="relative min-h-screen bg-[#ECECE8] text-[#141414] flex flex-col sm:flex-row selection:bg-[#1351AA] selection:text-white">
      <div className="fixed inset-0 paper-grain z-0" aria-hidden="true" />

      {/* Slim 56px Left Rail (Stages 01-05 + Tools) */}
      <LeftRail
        onOpenQR={() => setIsQROpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenInspector={() => setIsInspectorOpen(true)}
        onOpenCommand={() => setIsCommandOpen(true)}
      />

      {/* Right Main Column: Single Header + Calm Workspace */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 min-h-screen">
        <Header onOpenCommand={() => setIsCommandOpen(true)} />

        {isDualSimulator && <DualDeviceSimulator />}

        <main className="flex-1 overflow-x-hidden">
          {renderActiveStage()}
        </main>
      </div>

      <CommandPaletteModal
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
        onOpenQR={() => setIsQROpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenInspector={() => setIsInspectorOpen(true)}
      />
      <ResumeHandoffBanner />
      <ConflictModal />
      <DeviceHandoffModal isOpen={isQROpen} onClose={() => setIsQROpen(false)} />
      <TimeMachineModal isOpen={isHistoryOpen} onClose={() => setIsHistoryOpen(false)} />
      <StateInspectorDrawer isOpen={isInspectorOpen} onClose={() => setIsInspectorOpen(false)} />
      <ResurrectionSpotlight />
    </div>
  );
};

export default function App() {
  return (
    <StateProvider>
      <MainLayout />
    </StateProvider>
  );
}
