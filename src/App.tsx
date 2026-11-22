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

// Stage Views
import { Stage1DataConnect } from './components/stages/Stage1DataConnect';
import { Stage2MetricsScratchpad } from './components/stages/Stage2MetricsScratchpad';
import { Stage3CanvasStudio } from './components/stages/Stage3CanvasStudio';
import { Stage4Automations } from './components/stages/Stage4Automations';
import { Stage5ReviewDeploy } from './components/stages/Stage5ReviewDeploy';

const MainLayout: React.FC = () => {
  const { state, isDualSimulator } = useOperationalState();
  const [isQROpen, setIsQROpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  const renderActiveStage = () => {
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
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Top Header */}
      <Header
        onOpenQR={() => setIsQROpen(true)}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenInspector={() => setIsInspectorOpen(true)}
      />

      {/* Dual Device Live Simulator (Toggled) */}
      {isDualSimulator && <DualDeviceSimulator />}

      {/* 5-Stage Operational Pipeline Stepper */}
      <WorkflowStepper />

      {/* Active Stage Body */}
      <main className="flex-1 overflow-x-hidden">
        {renderActiveStage()}
      </main>

      {/* Contextual Handoff Resume Banner & Modal */}
      <ResumeHandoffBanner />

      {/* 3-Way Conflict Resolution Modal */}
      <ConflictModal />

      {/* Device Pairing & QR Code Modal */}
      <DeviceHandoffModal
        isOpen={isQROpen}
        onClose={() => setIsQROpen(false)}
      />

      {/* Time-Travel Event History Modal */}
      <TimeMachineModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />

      {/* Operational State Telemetry Inspector Drawer */}
      <StateInspectorDrawer
        isOpen={isInspectorOpen}
        onClose={() => setIsInspectorOpen(false)}
      />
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
