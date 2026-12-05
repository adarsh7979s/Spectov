// ========================================================
// StateSync Web - Main Application Root
// ========================================================
import React, { useState } from 'react';
import { StateProvider, useOperationalState } from './engine/StateContext';
import { Header } from './components/Header';
import { WorkflowStepper } from './components/WorkflowStepper';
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

  const renderActiveStage = () => {
    if (state.navigation.activeView === 'data_preview') {
      return <Stage1DataConnect />;
    }

    if (state.navigation.activeView === 'audit_log') {
      return (
        <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-5 animate-spring-up">
          <SectionIndex
            index="AUDIT"
            label="Causal Operational Event Log"
            rightSlot={
              <button
                onClick={() => updatePath('navigation.activeView', 'dashboard_designer', 'Returned to Studio Designer')}
                className="btn-keycap px-3 py-1.5 rounded-md text-xs font-semibold"
              >
                Back to Studio
              </button>
            }
          />
          <p className="text-xs font-mono text-[#8E929B]">
            navigation.activeView = audit_log • {checkpoints.length} persisted checkpoints
          </p>
          <div className="rounded-xl hairline-panel divide-y divide-white/[0.07] overflow-hidden">
            {checkpoints.slice(0, 15).map(cp => (
              <div
                key={cp.id}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs hover:bg-[#15181E] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-[#E8913C] border border-white/[0.08]">
                    S{cp.step}
                  </span>
                  <span className="font-medium text-[#FAFAFA]">{cp.label}</span>
                  <span className="text-[#8E929B] font-mono text-[11px]">{cp.description}</span>
                </div>
                <div className="font-mono text-[11px] text-[#8E929B] whitespace-nowrap">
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
    <div className="relative min-h-screen bg-[#07080A] text-[#F4F4F5] flex flex-col selection:bg-[#E8913C] selection:text-[#07080A]">
      {/* Subtle grain + restricted warm-aurora top horizon */}
      <div className="fixed inset-0 noise-overlay z-0" aria-hidden="true" />
      <div className="fixed top-0 inset-x-0 h-44 aurora-top-strip z-0" aria-hidden="true" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header
          onOpenQR={() => setIsQROpen(true)}
          onOpenHistory={() => setIsHistoryOpen(true)}
          onOpenInspector={() => setIsInspectorOpen(true)}
        />

        {isDualSimulator && <DualDeviceSimulator />}

        <WorkflowStepper />

        <main className="flex-1 overflow-x-hidden">
          {renderActiveStage()}
        </main>
      </div>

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
