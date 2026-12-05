// ========================================================
// Dual-Device Live Side-by-Side Simulator (Obsidian Hairline)
// ========================================================
import React, { useState, useEffect, useRef } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { ConflictResolver } from '../engine/conflictResolver';
import { SectionIndex } from './MotionPrimitives';
import {
  Laptop,
  Tablet,
  Wifi,
  WifiOff,
  Plus,
  Minimize2,
  CheckCircle2
} from 'lucide-react';
import type { NetworkState, OperationalState, CanvasWidget } from '../types/index.ts';

export const DualDeviceSimulator: React.FC = () => {
  const {
    state,
    updateState,
    injectConflict,
    setNetworkState,
    setIsDualSimulator
  } = useOperationalState();

  const [dev1Network, setDev1Network] = useState<NetworkState>('online');
  const [dev2Network, setDev2Network] = useState<NetworkState>('online');

  const [dev2Title, setDev2Title] = useState(state.unsavedWork.dashboardTitle);
  const [dev2OfflineChanges, setDev2OfflineChanges] = useState<string[]>([]);
  const [dev2PendingWidgets, setDev2PendingWidgets] = useState<CanvasWidget[]>([]);
  const [dev2PendingStep, setDev2PendingStep] = useState<number | null>(null);
  const [autoMergeToast, setAutoMergeToast] = useState<string | null>(null);

  const ancestorStateRef = useRef<OperationalState>(JSON.parse(JSON.stringify(state)));

  useEffect(() => {
    if (dev2Network === 'online' && dev2OfflineChanges.length === 0) {
      setDev2Title(state.unsavedWork.dashboardTitle);
    }
  }, [state.unsavedWork.dashboardTitle, dev2Network, dev2OfflineChanges.length]);

  const toggleDevice1Network = () => {
    const next: NetworkState = dev1Network === 'online' ? 'offline' : 'online';
    setDev1Network(next);
    setNetworkState(next);
  };

  const handleDevice1Edit = (newTitle: string) => {
    updateState(
      prev => {
        prev.unsavedWork.dashboardTitle = newTitle;
        prev.unsavedWork.dirtyFields['dashboardTitle'] = true;
        prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
        return prev;
      },
      'Edited title on Laptop A',
      'unsavedWork.dashboardTitle'
    );
  };

  const handleDevice2Disconnect = () => {
    ancestorStateRef.current = JSON.parse(JSON.stringify(state));
    setDev2Title(state.unsavedWork.dashboardTitle);
    setDev2PendingWidgets([]);
    setDev2PendingStep(null);
    setDev2OfflineChanges([]);
    setDev2Network('offline');
  };

  const handleDevice2Edit = (newTitle: string) => {
    setDev2Title(newTitle);
    if (dev2Network === 'offline') {
      setDev2OfflineChanges(prev => {
        const filtered = prev.filter(item => !item.startsWith('Title modified'));
        return [...filtered, `Title modified to "${newTitle}"`];
      });
    } else {
      updateState(
        prev => {
          prev.unsavedWork.dashboardTitle = newTitle;
          prev.unsavedWork.dirtyFields['dashboardTitle'] = true;
          prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
          return prev;
        },
        'Edited on Tablet B',
        'unsavedWork.dashboardTitle',
        { deviceId: 'dev_sim_tablet', deviceName: 'Tablet B (iPad Pro)' }
      );
    }
  };

  const handleDevice2AdvanceStep = () => {
    const baseStep = dev2PendingStep ?? state.workflow.currentStep;
    const nextStep = baseStep === 5 ? 1 : baseStep + 1;
    if (dev2Network === 'offline') {
      setDev2PendingStep(nextStep);
      setDev2OfflineChanges(prev => [...prev, `Workflow moved to Stage ${nextStep}`]);
    } else {
      updateState(
        prev => {
          prev.workflow.currentStep = nextStep;
          prev.workflow.lastStepChangeAt = Date.now();
          return prev;
        },
        'Advanced step from Tablet B',
        'workflow.currentStep',
        { deviceId: 'dev_sim_tablet', deviceName: 'Tablet B (iPad Pro)' }
      );
    }
  };

  const handleDevice2AddWidget = () => {
    const newWidget: CanvasWidget = {
      id: 'w-tablet-' + Date.now().toString(36),
      type: 'kpi',
      title: 'Tablet Draft Metric',
      metric: 'CAC',
      value: '$240',
      x: 0,
      y: 0,
      w: 3,
      h: 2,
      isDraft: true
    };
    if (dev2Network === 'offline') {
      setDev2PendingWidgets(prev => [...prev, newWidget]);
      setDev2OfflineChanges(prev => [...prev, `Added draft widget "${newWidget.title}"`]);
    } else {
      updateState(
        prev => {
          prev.unsavedWork.widgets.push(newWidget);
          prev.unsavedWork.uncommittedEditsCount += 1;
          return prev;
        },
        'Added widget on Tablet B',
        'unsavedWork.widgets',
        { deviceId: 'dev_sim_tablet', deviceName: 'Tablet B (iPad Pro)' }
      );
    }
  };

  const handleDevice2Reconnect = () => {
    setDev2Network('online');
    if (dev2OfflineChanges.length === 0) return;

    const remoteCandidate: OperationalState = JSON.parse(JSON.stringify(ancestorStateRef.current));
    remoteCandidate.meta.lastModifiedByDeviceId = 'dev_tablet_b';
    remoteCandidate.meta.lastModifiedByDeviceName = 'Tablet B (iPad Pro)';
    remoteCandidate.meta.lastModifiedAt = Date.now();
    remoteCandidate.meta.version = state.meta.version + 1;
    remoteCandidate.unsavedWork.dashboardTitle = dev2Title;
    if (dev2PendingStep !== null) {
      remoteCandidate.workflow.currentStep = dev2PendingStep;
    }
    if (dev2PendingWidgets.length > 0) {
      remoteCandidate.unsavedWork.widgets.push(...dev2PendingWidgets);
    }

    const mergeResult = ConflictResolver.threeWayMerge(ancestorStateRef.current, state, remoteCandidate);

    if (mergeResult.hasConflicts) {
      updateState(() => mergeResult.mergedState, 'Merged non-conflicting Tablet B changes');
      for (const c of mergeResult.conflicts) {
        injectConflict(c);
      }
    } else if (mergeResult.autoResolvedFields.length > 0) {
      updateState(() => mergeResult.mergedState, 'Auto-merged offline Tablet B edits');
      setAutoMergeToast(`3-Way Auto-Merged: ${mergeResult.autoResolvedFields.join(' · ')}`);
      setTimeout(() => setAutoMergeToast(null), 5000);
    }

    setDev2OfflineChanges([]);
    setDev2PendingWidgets([]);
    setDev2PendingStep(null);
  };

  return (
    <div className="p-4 sm:p-5 bg-[#07080A] border-b border-white/[0.09] animate-spring-up">
      <div className="max-w-7xl mx-auto space-y-4">
        <SectionIndex
          index="SIM"
          label="Dual-Device Mesh & Offline Divergence"
          rightSlot={
            <button
              onClick={() => setIsDualSimulator(false)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0E1014] border border-white/[0.1] hover:border-white/[0.22] text-xs font-medium text-[#A1A1AA] hover:text-[#FAFAFA]"
            >
              <Minimize2 className="w-3.5 h-3.5" />
              Close
            </button>
          }
        />

        {autoMergeToast && (
          <div className="p-3 rounded-lg bg-[#22C55E]/10 border border-[#22C55E]/30 text-xs font-mono text-[#22C55E] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{autoMergeToast}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Device 1: Laptop A */}
          <div className="rounded-xl hairline-panel overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 bg-[#07080A] border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FAFAFA]">
                <Laptop className="w-4 h-4 text-[#8E929B]" />
                <span>Device 1: Laptop A (MacBook Pro)</span>
              </div>

              <button
                onClick={toggleDevice1Network}
                className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold flex items-center gap-1.5 border transition-colors ${
                  dev1Network === 'online'
                    ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30'
                    : 'bg-[#F43F5E]/10 text-[#FDA4AF] border-[#F43F5E]/35'
                }`}
              >
                {dev1Network === 'online' ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                {dev1Network === 'online' ? 'CONNECTED' : 'OFFLINE'}
              </button>
            </div>

            <div className="p-4 space-y-3.5 flex-1">
              <div>
                <label className="text-[10px] font-mono text-[#8E929B] uppercase tracking-[0.1em] block mb-1.5">
                  Editing Dashboard Title (Laptop)
                </label>
                <input
                  type="text"
                  value={state.unsavedWork.dashboardTitle}
                  onChange={(e) => handleDevice1Edit(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#07080A] border border-white/[0.09] text-xs text-[#FAFAFA] focus:outline-none focus:border-white/30"
                />
              </div>

              <div className="grid grid-cols-3 gap-px bg-white/[0.08] border border-white/[0.08] rounded-lg overflow-hidden text-[11px] font-mono">
                <div className="p-2.5 bg-[#07080A]">
                  <div className="text-[#6E737D] text-[10px]">STAGE</div>
                  <div className="text-[#FAFAFA] font-semibold mt-0.5">0{state.workflow.currentStep}</div>
                </div>
                <div className="p-2.5 bg-[#07080A]">
                  <div className="text-[#6E737D] text-[10px]">WIDGETS</div>
                  <div className="text-[#E8913C] font-semibold mt-0.5">{state.unsavedWork.widgets.length}</div>
                </div>
                <div className="p-2.5 bg-[#07080A]">
                  <div className="text-[#6E737D] text-[10px]">FORMULA</div>
                  <div className="text-[#22C55E] font-semibold mt-0.5 truncate">
                    {state.temporaryCalculations.formulas[0]?.name || 'MRR'}
                  </div>
                </div>
              </div>

              {dev1Network === 'offline' && (
                <div className="p-2.5 rounded-lg bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-[11px] font-mono text-[#FDA4AF] flex items-center gap-2">
                  <WifiOff className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>Laptop A OFFLINE — mutations queued in IndexedDB WAL.</span>
                </div>
              )}
            </div>
          </div>

          {/* Device 2: Tablet B */}
          <div className="rounded-xl hairline-panel overflow-hidden flex flex-col">
            <div className="px-4 py-2.5 bg-[#07080A] border-b border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#FAFAFA]">
                <Tablet className="w-4 h-4 text-[#E8913C]" />
                <span>Device 2: Tablet B (iPad Pro)</span>
              </div>

              <button
                onClick={() => {
                  if (dev2Network === 'online') {
                    handleDevice2Disconnect();
                  } else {
                    handleDevice2Reconnect();
                  }
                }}
                className={`px-2.5 py-1 rounded-md text-[10px] font-mono font-semibold flex items-center gap-1.5 border transition-colors ${
                  dev2Network === 'online'
                    ? 'bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30'
                    : 'bg-[#FF5A3A]/15 text-[#F5B87A] border-[#FF5A3A]/40'
                }`}
              >
                {dev2Network === 'online' ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                {dev2Network === 'online' ? 'CONNECTED' : 'OFFLINE · RECONNECT'}
              </button>
            </div>

            <div className="p-4 space-y-3.5 flex-1">
              <div className="p-3 rounded-lg bg-[#07080A] border border-[#E8913C]/30">
                <div className="text-[10px] font-mono uppercase tracking-[0.1em] text-[#E8913C] mb-1">
                  Reconstructed Tablet Context
                </div>
                <p className="text-[11px] text-[#D4D4D8]">
                  “You were editing <span className="font-semibold text-[#FAFAFA]">"{state.unsavedWork.dashboardTitle}"</span> at Stage {dev2PendingStep ?? state.workflow.currentStep} with {state.unsavedWork.uncommittedEditsCount + dev2OfflineChanges.length} unsaved changes.”
                </p>
              </div>

              <div>
                <label className="text-[10px] font-mono text-[#8E929B] uppercase tracking-[0.1em] block mb-1.5">
                  Simulate Concurrent Edit (Tablet)
                </label>
                <input
                  type="text"
                  value={dev2Title}
                  onChange={(e) => handleDevice2Edit(e.target.value)}
                  placeholder="Type divergent title on Tablet..."
                  className="w-full px-3 py-2 rounded-lg bg-[#07080A] border border-white/[0.09] text-xs text-[#FAFAFA] focus:outline-none focus:border-[#E8913C]/60"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  onClick={handleDevice2AdvanceStep}
                  className="btn-keycap px-3 py-1.5 rounded-lg font-semibold text-xs"
                >
                  Advance Stage
                </button>

                <button
                  onClick={handleDevice2AddWidget}
                  className="px-3 py-1.5 rounded-lg bg-[#15181E] hover:bg-white/[0.08] border border-white/[0.1] text-[#E4E4E7] font-medium text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 text-[#E8913C]" />
                  Widget
                </button>
              </div>

              {dev2OfflineChanges.length > 0 && (
                <div className="p-2.5 rounded-lg bg-[#E8913C]/10 border border-[#E8913C]/35 text-[11px] font-mono text-[#F5B87A]">
                  {dev2OfflineChanges.length} offline edit(s) pending — click RECONNECT to run 3-way CRDT merge.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
