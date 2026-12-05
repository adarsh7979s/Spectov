// ========================================================
// Slim 52px Single-Row Header (Concept 3 — Neural Noir)
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { GlideTabs, SlidingCounter } from './MotionPrimitives';
import {
  Laptop,
  Tablet,
  Smartphone,
  Wifi,
  WifiOff,
  Gauge,
  Command,
  Columns
} from 'lucide-react';
import type { DeviceType, NetworkState } from '../types/index.ts';

export const STAGE_META = [
  { id: 1, code: '01', title: 'Data Connect' },
  { id: 2, code: '02', title: 'Scratchpad' },
  { id: 3, code: '03', title: 'Canvas Studio' },
  { id: 4, code: '04', title: 'Automations' },
  { id: 5, code: '05', title: 'Review & Deploy' }
];

interface HeaderProps {
  onOpenQR: () => void;
  onOpenCommand: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenQR, onOpenCommand }) => {
  const {
    state,
    updateState,
    currentDevice,
    setDeviceDetails,
    networkState,
    setNetworkState,
    conflicts,
    saveStatus,
    isDualSimulator,
    setIsDualSimulator
  } = useOperationalState();

  const [showEnvPopover, setShowEnvPopover] = useState(false);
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

  const devicePresets: Array<{ name: string; type: DeviceType }> = [
    { name: 'MacBook Pro 16" (Chrome)', type: 'desktop' },
    { name: 'iPad Pro 12.9" (Safari)', type: 'tablet' },
    { name: 'iPhone 15 Pro (Safari Mobile)', type: 'mobile' },
    { name: 'Lenovo ThinkPad X1 (Edge)', type: 'desktop' }
  ];

  const networkTabOptions: Array<{
    id: NetworkState;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: 'online', label: 'Online', icon: <Wifi className="w-3 h-3 text-[#22C55E]" /> },
    { id: 'offline', label: 'Offline', icon: <WifiOff className="w-3 h-3 text-[#F43F5E]" /> },
    { id: 'slow3g', label: '3G', icon: <Gauge className="w-3 h-3 text-[#D4B483]" /> }
  ];

  const activeNetTab: NetworkState = networkState === 'flaky' ? 'slow3g' : networkState;

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#0A0A0A]/90 backdrop-blur-md border-b border-[#C8A97E]/25 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Spaced STATESYNC Wordmark + Compact Status Dot */}
      <div className="flex items-center gap-3.5">
        <button
          onClick={() => handleStepClick(3)}
          className="font-display font-semibold text-xs sm:text-sm tracking-[0.24em] text-[#F3EFEA] uppercase hover:text-[#D4B483] transition-colors"
        >
          STATESYNC
        </button>

        <div className="relative hidden sm:block">
          <button
            onClick={() => setShowEnvPopover(!showEnvPopover)}
            title="Switch Network or Device Identity"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#111111] border border-[#C8A97E]/20 hover:border-[#D4B483]/50 font-mono text-[10px] text-[#8A857E] hover:text-[#F3EFEA] transition-colors"
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                saveStatus === 'offline_queued'
                  ? 'bg-[#F43F5E]'
                  : saveStatus === 'conflict'
                  ? 'bg-[#D4B483]'
                  : 'bg-[#22C55E]'
              }`}
            />
            {saveStatus === 'offline_queued' ? (
              <span className="text-[#FDA4AF]">QUEUE {state.unsavedWork.uncommittedEditsCount}</span>
            ) : saveStatus === 'conflict' ? (
              <span className="text-[#D4B483]">CONFLICT ({conflicts.length})</span>
            ) : (
              <span>
                <SlidingCounter value={state.meta.version} prefix="v" className="text-[#F3EFEA]" /> ·{' '}
                {currentDevice.deviceName.split(' (')[0]}
              </span>
            )}
          </button>

          {showEnvPopover && (
            <div className="absolute left-0 top-full mt-2 w-72 rounded-xl bg-[#111111] border border-[#C8A97E]/30 p-3 shadow-2xl z-50 animate-spring-up space-y-3">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#8A857E] mb-1.5">
                  Network State
                </div>
                <GlideTabs
                  size="xs"
                  options={networkTabOptions}
                  value={activeNetTab}
                  onChange={setNetworkState}
                  className="w-full justify-between"
                />
              </div>

              <div className="pt-2 border-t border-[#C8A97E]/15">
                <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-[#8A857E] mb-1.5">
                  Device Identity
                </div>
                <div className="space-y-1">
                  {devicePresets.map((dev, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setDeviceDetails(dev.name, dev.type);
                        setShowEnvPopover(false);
                      }}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-left transition-colors ${
                        currentDevice.deviceName === dev.name
                          ? 'bg-[#171614] border border-[#D4B483]/40 text-[#F3EFEA] font-medium'
                          : 'hover:bg-[#171614] text-[#8A857E]'
                      }`}
                    >
                      {dev.type === 'desktop' && <Laptop className="w-3.5 h-3.5 text-[#8A857E]" />}
                      {dev.type === 'tablet' && <Tablet className="w-3.5 h-3.5 text-[#D4B483]" />}
                      {dev.type === 'mobile' && <Smartphone className="w-3.5 h-3.5 text-[#22C55E]" />}
                      <span className="truncate">{dev.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center: 5-Dot Stage Stepper (Concept 3 signature) */}
      <nav aria-label="Workflow stages" className="flex items-center gap-3">
        <div className="flex items-center gap-2.5">
          {STAGE_META.map(stage => {
            const isActive = state.navigation.activeView === 'dashboard_designer' && currentStep === stage.id;
            const isDone = state.workflow.completedSteps.includes(stage.id);
            return (
              <button
                key={stage.id}
                onClick={() => handleStepClick(stage.id)}
                title={`Stage ${stage.code}: ${stage.title}`}
                aria-label={`Stage ${stage.code}: ${stage.title}`}
                className="p-1 group focus:outline-none"
              >
                <span
                  className={`block rounded-full transition-all duration-200 ${
                    isActive
                      ? 'w-2.5 h-2.5 bg-[#D4B483] ring-2 ring-[#D4B483]/25'
                      : isDone
                      ? 'w-2 h-2 bg-[#C8A97E]/70 group-hover:bg-[#D4B483]'
                      : 'w-2 h-2 bg-[#34312C] group-hover:bg-[#8A857E]'
                  }`}
                />
              </button>
            );
          })}
        </div>
        <span className="hidden md:inline font-mono text-[10px] text-[#8A857E] tracking-[0.08em]">
          0{currentStep} · {STAGE_META[currentStep - 1]?.title.toUpperCase()}
        </span>
      </nav>

      {/* Right: ⌘K + Dual View + Pair Device */}
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenCommand}
          title="Command Palette & Chaos Monkey (⌘K)"
          className="btn-noir px-2.5 py-1.5 rounded-lg text-xs font-mono flex items-center gap-1"
        >
          <Command className="w-3.5 h-3.5 text-[#D4B483]" />
          <span className="hidden sm:inline text-[11px]">K</span>
        </button>

        <button
          onClick={() => setIsDualSimulator(!isDualSimulator)}
          title="Toggle Dual-Device Offline Divergence Simulator"
          className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
            isDualSimulator ? 'btn-champagne font-semibold' : 'btn-noir'
          }`}
        >
          <Columns className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">{isDualSimulator ? 'Exit Dual' : 'Dual View'}</span>
        </button>

        <button
          onClick={onOpenQR}
          className="btn-noir px-3.5 py-1.5 rounded-lg text-xs font-medium text-[#E8D5B7]"
        >
          Pair Device
        </button>
      </div>
    </header>
  );
};
