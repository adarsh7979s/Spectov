// ========================================================
// StateSync Web - Main Application Root (Concept 3 Split)
// ========================================================
import React, { useEffect, useState } from 'react';
import { StateProvider, useOperationalState } from './engine/StateContext';
import { Header } from './components/Header';
import { LiveContinuityPanel } from './components/LiveContinuityPanel';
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
        <div className="max-w-4xl mx-auto p-6 space-y-5 animate-spring-up">
          <SectionIndex
            index="AUDIT"
            label="Causal Operational Event Log"
            rightSlot={
              <button
                onClick={() => updatePath('navigation.activeView', 'dashboard_designer', 'Returned to Studio Designer')}
                className="btn-champagne px-3 py-1.5 rounded-lg text-xs font-semibold"
              >
                Back to Studio
              </button>
            }
          />
          <p className="text-xs font-mono text-[#8A857E]">
            navigation.activeView = audit_log · {checkpoints.length} persisted checkpoints
          </p>
          <div className="rounded-xl noir-card divide-y divide-[#C8A97E]/15 overflow-hidden">
            {checkpoints.slice(0, 15).map(cp => (
              <div
                key={cp.id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-[#171614] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#0A0A0A] text-[#D4B483] border border-[#C8A97E]/25 font-semibold">
                    0{cp.step}
                  </span>
                  <span className="font-medium text-[#F3EFEA]">{cp.label}</span>
                  <span className="text-[#8A857E] font-mono text-[11px]">{cp.description}</span>
                </div>
                <div className="font-mono text-[11px] text-[#8A857E] whitespace-nowrap">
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
    <div className="min-h-screen bg-[#0A0A0A] text-[#F3EFEA] flex flex-col selection:bg-[#D4B483] selection:text-[#0A0A0A]">
      <Header
        onOpenQR={() => setIsQROpen(true)}
        onOpenCommand={() => setIsCommandOpen(true)}
      />

      {isDualSimulator && <DualDeviceSimulator />}

      {/* 65 / 35 Neural Noir Split Focus Workbench */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        <main className="flex-1 min-w-0 overflow-x-hidden">
          {renderActiveStage()}
        </main>

        <LiveContinuityPanel
          onOpenHistory={() => setIsHistoryOpen(true)}
          onOpenInspector={() => setIsInspectorOpen(true)}
        />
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
