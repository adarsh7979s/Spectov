// ========================================================
// Dual-Device Live Side-by-Side Simulator
// Solves: Instant simultaneous demo of cross-device handoff,
// offline divergence, and 3-way conflict resolution.
// ========================================================
import React, { useState } from 'react';
import { useOperationalState } from '../engine/StateContext';
import { 
  Laptop, 
  Tablet, 
  Wifi, 
  WifiOff, 
  Sparkles, 
  Check, 
  AlertTriangle, 
  Plus, 
  X,
  Minimize2,
  TrendingUp,
  Sliders,
  Maximize2
} from 'lucide-react';
import { NetworkState } from '../types';

export const DualDeviceSimulator: React.FC = () => {
  const { 
    state, 
    updateState, 
    updatePath, 
    resolveConflict, 
    conflicts, 
    setIsDualSimulator 
  } = useOperationalState();

  // Simulated Device 1 (Laptop) and Device 2 (Tablet) states
  const [dev1Network, setDev1Network] = useState<NetworkState>('online');
  const [dev2Network, setDev2Network] = useState<NetworkState>('online');

  // Device 2 local draft divergences
  const [dev2Title, setDev2Title] = useState(state.unsavedWork.dashboardTitle);
  const [dev2Step, setDev2Step] = useState(state.workflow.currentStep);
  const [dev2OfflineChanges, setDev2OfflineChanges] = useState<string[]>([]);

  // Apply edit on Device 1 (Laptop)
  const handleDevice1Edit = (newTitle: string) => {
    updateState(prev => {
      prev.unsavedWork.dashboardTitle = newTitle;
      prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
      return prev;
    }, 'Edited title on Laptop A', 'unsavedWork.dashboardTitle');
  };

  // Apply edit on Device 2 (Tablet)
  const handleDevice2Edit = (newTitle: string) => {
    setDev2Title(newTitle);
    if (dev2Network === 'offline') {
      setDev2OfflineChanges(prev => [...prev, `Title modified to "${newTitle}"`]);
    } else {
      // If online, broadcast directly
      updateState(prev => {
        prev.meta.lastModifiedByDeviceId = 'dev_sim_tablet';
        prev.meta.lastModifiedByDeviceName = 'Tablet B (iPad Pro)';
        prev.unsavedWork.dashboardTitle = newTitle;
        prev.unsavedWork.uncommittedEditsCount = (prev.unsavedWork.uncommittedEditsCount || 0) + 1;
        return prev;
      }, 'Edited on Tablet B');
    }
  };

  // Reconnect Device 2 -> triggers sync or conflict
  const handleDevice2Reconnect = () => {
    setDev2Network('online');
    if (dev2OfflineChanges.length > 0 && dev2Title !== state.unsavedWork.dashboardTitle) {
      // Divergence occurred while Device 2 was offline!
      // Trigger 3-way merge conflict
      updateState(prev => {
        prev.meta.version += 1;
        return prev;
      });
      // Fire simulated conflict
      const syntheticConflict = {
        id: 'conflict_dual_sim_' + Date.now(),
        path: 'unsavedWork.dashboardTitle',
        fieldLabel: 'Dashboard Title',
        baseValue: 'Executive ARR & Customer Velocity Q4',
        localValue: state.unsavedWork.dashboardTitle,
        remoteValue: dev2Title,
        localDevice: {
          id: 'dev_laptop_a',
          name: 'Laptop A (MacBook Pro)',
          timestamp: Date.now() - 30000
        },
        remoteDevice: {
          id: 'dev_tablet_b',
          name: 'Tablet B (iPad Air)',
          timestamp: Date.now()
        }
      };
      conflicts.push(syntheticConflict as any);
      setDev2OfflineChanges([]);
    }
  };

  return (
    <div className="p-4 sm:p-6 bg-slate-950 border-b border-slate-800">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400">
              <Sparkles className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white">
                  Dual-Device Real-Time Operational Simulator
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  Side-by-Side Verification
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Demonstrates state capture, offline severance on Laptop A, handoff to Tablet B, and automatic 3-way reconciliation.
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsDualSimulator(false)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-slate-500 text-xs font-semibold text-slate-300 hover:text-white"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            Close Simulator
          </button>
        </div>

        {/* Dual Viewport Frames */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Device 1 Frame: Laptop A */}
          <div className="rounded-2xl bg-slate-900 border border-sky-500/30 overflow-hidden shadow-2xl flex flex-col">
            {/* Device 1 Top Bar */}
            <div className="p-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                <Laptop className="w-4 h-4 text-sky-400" />
                <span>Device 1: Laptop A (MacBook Pro)</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setDev1Network(dev1Network === 'online' ? 'offline' : 'online')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold flex items-center gap-1 transition-colors ${
                    dev1Network === 'online'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {dev1Network === 'online' ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  {dev1Network === 'online' ? 'Connected' : 'Offline'}
                </button>
              </div>
            </div>

            {/* Device 1 Content Preview */}
            <div className="p-4 space-y-4 flex-1">
              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Editing Dashboard Title on Laptop:
                </label>
                <input
                  type="text"
                  value={state.unsavedWork.dashboardTitle}
                  onChange={(e) => handleDevice1Edit(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span>Current Workflow Stage:</span>
                  <span className="text-sky-400 font-mono">Stage {state.workflow.currentStep}</span>
                </div>
                <div className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span>Unsaved Widgets on Canvas:</span>
                  <span className="text-amber-400 font-mono">{state.unsavedWork.widgets.length} items</span>
                </div>
                <div className="text-[11px] font-semibold text-slate-300 flex items-center justify-between">
                  <span>Temporary Formula:</span>
                  <span className="text-emerald-400 font-mono">
                    {state.temporaryCalculations.formulas[0]?.name || 'MRR'}
                  </span>
                </div>
              </div>

              {dev1Network === 'offline' && (
                <div className="p-3 rounded-lg bg-rose-950/30 border border-rose-500/30 text-xs text-rose-300 flex items-center gap-2">
                  <WifiOff className="w-4 h-4 text-rose-400" />
                  <span>Laptop A is OFFLINE. Changes queue in local IndexedDB WAL.</span>
                </div>
              )}
            </div>
          </div>

          {/* Device 2 Frame: Tablet B */}
          <div className="rounded-2xl bg-slate-900 border border-indigo-500/30 overflow-hidden shadow-2xl flex flex-col">
            {/* Device 2 Top Bar */}
            <div className="p-3 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                <Tablet className="w-4 h-4 text-indigo-400" />
                <span>Device 2: Tablet B (iPad Pro)</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (dev2Network === 'online') {
                      setDev2Network('offline');
                    } else {
                      handleDevice2Reconnect();
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold flex items-center gap-1 transition-colors ${
                    dev2Network === 'online'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  }`}
                >
                  {dev2Network === 'online' ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  {dev2Network === 'online' ? 'Connected' : 'Offline (Click to Reconnect)'}
                </button>
              </div>
            </div>

            {/* Device 2 Content Preview */}
            <div className="p-4 space-y-4 flex-1">
              {/* Context Handoff Notification on Tablet */}
              <div className="p-3 rounded-xl bg-indigo-950/40 border border-indigo-500/40">
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-300 mb-1">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  Reconstructed Context on Tablet:
                </div>
                <p className="text-[11px] text-slate-300">
                  “You were editing <span className="font-semibold text-white">"{state.unsavedWork.dashboardTitle}"</span> at Stage {state.workflow.currentStep} with {state.unsavedWork.uncommittedEditsCount} unsaved modifications.”
                </p>
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                  Simulate Concurrent Edit on Tablet:
                </label>
                <input
                  type="text"
                  value={dev2Title}
                  onChange={(e) => handleDevice2Edit(e.target.value)}
                  placeholder="Type divergent title on Tablet..."
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => {
                    const nextStep = state.workflow.currentStep === 5 ? 1 : state.workflow.currentStep + 1;
                    updatePath('workflow.currentStep', nextStep, 'Advanced step from Tablet B');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors"
                >
                  Advance Stage on Tablet
                </button>

                <button
                  onClick={() => {
                    const newWidget = {
                      id: 'w-tablet-' + Date.now().toString(36),
                      type: 'kpi' as const,
                      title: 'Tablet Draft Metric',
                      metric: 'CAC',
                      value: '$240',
                      x: 0,
                      y: 0,
                      w: 3,
                      h: 2,
                      isDraft: true
                    };
                    updateState(prev => {
                      prev.unsavedWork.widgets.push(newWidget);
                      prev.unsavedWork.uncommittedEditsCount += 1;
                      return prev;
                    }, 'Added widget on Tablet B');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  + Widget on Tablet
                </button>
              </div>

              {dev2OfflineChanges.length > 0 && (
                <div className="p-3 rounded-lg bg-amber-950/30 border border-amber-500/30 text-xs text-amber-300">
                  {dev2OfflineChanges.length} offline edit(s) pending. Reconnect Tablet B to trigger 3-way merge conflict.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

