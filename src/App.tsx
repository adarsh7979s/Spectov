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
        <div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-white">Operational Audit & Causal Event Log</h2>
              <p className="text-xs text-slate-400">
                Synced view state (`navigation.activeView = audit_log`) • {checkpoints.length} recorded checkpoints
              </p>
            </div>
            <button
              onClick={() => updatePath('navigation.activeView', 'dashboard_designer', 'Returned to Studio Designer')}
              className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
            >
              Back to Studio Designer
            </button>
          </div>
          <div className="space-y-2">
            {checkpoints.slice(0, 15).map(cp => (
              <div key={cp.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="font-mono font-bold text-indigo-300">{cp.label}</span>
                  <span className="text-slate-400 ml-2">{cp.description}</span>
                </div>
                <div className="font-mono text-[11px] text-slate-500">
                  {cp.deviceName} • Stage {cp.step} • {new Date(cp.timestamp).toLocaleTimeString()}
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

      {/* Continuity Telemetry HUD & Animated Resurrection Replay */}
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
