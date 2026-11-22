// ========================================================
// StateSync Central React Context & Reactive Provider
// ========================================================
import React, { createContext, useContext, useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { 
  OperationalState, 
  DeviceInfo, 
  NetworkState, 
  StateConflict, 
  DeviceType,
  CanvasWidget,
  MetricFormula 
} from '../types';
import { createDefaultState } from './defaultState';
import { persistence } from './persistence';
import { SyncMesh } from './syncMesh';
import { ConflictResolver } from './conflictResolver';
import { TimeMachine, HistoryCheckpoint } from './timeMachine';
import { generateNaturalLanguageContext, applyPathUpdate } from './capture';

// Generate or retrieve persistent local device ID
function getOrInitDeviceId(): { id: string; name: string; type: DeviceType } {
  let devId = localStorage.getItem('statesync_device_id');
  let devName = localStorage.getItem('statesync_device_name');
  let devType = (localStorage.getItem('statesync_device_type') as DeviceType) || 'desktop';

  if (!devId) {
    devId = 'dev_' + Math.random().toString(36).substring(2, 8);
    // Auto-detect realistic device name
    const isMobile = /Android|iPhone/i.test(navigator.userAgent);
    const isTablet = /iPad|Tablet/i.test(navigator.userAgent);
    if (isMobile) {
      devName = 'iPhone 15 Pro (Safari)';
      devType = 'mobile';
    } else if (isTablet) {
      devName = 'iPad Air (Safari)';
      devType = 'tablet';
    } else {
      devName = 'MacBook Pro 16" (Chrome)';
      devType = 'desktop';
    }
    localStorage.setItem('statesync_device_id', devId);
    localStorage.setItem('statesync_device_name', devName);
    localStorage.setItem('statesync_device_type', devType);
  }

  return { id: devId, name: devName || 'Workstation A', type: devType };
}

interface HandoffPrompt {
  fromDevice: DeviceInfo;
  previousState: OperationalState;
  headline: string;
  subheadline: string;
  details: string[];
  offlineModifications: number;
}

interface StateContextType {
  state: OperationalState;
  updateState: (updater: (prev: OperationalState) => OperationalState, description?: string, path?: string) => void;
  updatePath: (path: string, value: any, description?: string) => void;
  currentDevice: DeviceInfo;
  setDeviceDetails: (name: string, type: DeviceType) => void;
  networkState: NetworkState;
  setNetworkState: (net: NetworkState) => void;
  connectedDevices: DeviceInfo[];
  conflicts: StateConflict[];
  resolveConflict: (conflictId: string, choice: 'keep_local' | 'keep_remote' | 'merge_both' | 'fork') => void;
  handoffNotice: HandoffPrompt | null;
  acceptHandoff: () => void;
  dismissHandoff: () => void;
  timeMachine: TimeMachine;
  checkpoints: HistoryCheckpoint[];
  restoreCheckpoint: (checkpointId: string) => void;
  restoreViewportAndFocus: () => void;
  isDualSimulator: boolean;
  setIsDualSimulator: (val: boolean) => void;
  // Chaos Monkey & Test Hooks
  simulateCrash: () => void;
  simulateConcurrentConflict: () => void;
  simulateDeviceHandoffTrigger: () => void;
  simulateStaleReturnDays: (days: number) => void;
  resetAll: () => void;
  saveStatus: 'saved' | 'saving' | 'offline_queued' | 'conflict';
}

const StateContext = createContext<StateContextType | null>(null);

export const StateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialDev = useMemo(() => getOrInitDeviceId(), []);

  const [currentDevice, setCurrentDevice] = useState<DeviceInfo>({
    deviceId: initialDev.id,
    deviceName: initialDev.name,
    deviceType: initialDev.type,
    browser: 'Chrome 128',
    os: 'macOS / Windows',
    lastActive: Date.now(),
    isCurrentDevice: true,
    networkState: 'online'
  });

  const [state, setState] = useState<OperationalState>(() => {
    return createDefaultState(currentDevice.deviceId, currentDevice.deviceName);
  });

  const [networkState, setNetworkStateState] = useState<NetworkState>('online');
  const [connectedDevices, setConnectedDevices] = useState<DeviceInfo[]>([]);
  const [conflicts, setConflicts] = useState<StateConflict[]>([]);
  const [handoffNotice, setHandoffNotice] = useState<HandoffPrompt | null>(null);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'offline_queued' | 'conflict'>('saved');
  const [isDualSimulator, setIsDualSimulator] = useState<boolean>(false);

  // TimeMachine instance
  const timeMachineRef = useRef<TimeMachine>(new TimeMachine(state));
  const [checkpoints, setCheckpoints] = useState<HistoryCheckpoint[]>(() => timeMachineRef.current.getCheckpoints());

  // Base state reference for 3-way merge
  const baseStateRef = useRef<OperationalState>(JSON.parse(JSON.stringify(state)));

  // SyncMesh reference
  const syncMeshRef = useRef<SyncMesh | null>(null);

  // Initialize SyncMesh and hydrate from storage on mount
  useEffect(() => {
    const mesh = new SyncMesh(currentDevice);
    syncMeshRef.current = mesh;

    // Listeners
    mesh.onStateUpdate((remoteState, fromDevice) => {
      handleRemoteStateUpdate(remoteState, fromDevice);
    });

    mesh.onConflict((conflict) => {
      setConflicts(prev => [...prev, conflict]);
      setSaveStatus('conflict');
    });

    mesh.onDeviceList((devs) => {
      setConnectedDevices(devs);
    });

    mesh.onNetworkState((net) => {
      setNetworkStateState(net);
      if (net === 'offline') {
        setSaveStatus('offline_queued');
      } else {
        setSaveStatus('saved');
      }
    });

    // Hydrate state from IndexedDB or LocalStorage WAL
    persistence.loadLatestState().then((stored) => {
      if (stored) {
        console.log('[StateSync] Successfully hydrated operational state from persistence');
        setState(stored);
        baseStateRef.current = JSON.parse(JSON.stringify(stored));
        timeMachineRef.current.recordCheckpoint(
          stored,
          'Restored from Crash-Proof WAL',
          'Recovered exact state after restart/tab reopen',
          true
        );
        setCheckpoints(timeMachineRef.current.getCheckpoints());

        // Check if this was edited by another device recently
        if (stored.meta.lastModifiedByDeviceId !== currentDevice.deviceId) {
          const nl = generateNaturalLanguageContext(stored, stored.meta.lastModifiedByDeviceName);
          setHandoffNotice({
            fromDevice: {
              deviceId: stored.meta.lastModifiedByDeviceId,
              deviceName: stored.meta.lastModifiedByDeviceName,
              deviceType: 'tablet',
              browser: 'Safari',
              os: 'iOS',
              lastActive: stored.meta.lastModifiedAt,
              isCurrentDevice: false,
              networkState: 'online'
            },
            previousState: stored,
            headline: nl.headline,
            subheadline: nl.subheadline,
            details: nl.details,
            offlineModifications: stored.unsavedWork.uncommittedEditsCount
          });
        }
      }
    });

    return () => {
      mesh.destroy();
    };
  }, []);

  // Update device details
  const setDeviceDetails = useCallback((name: string, type: DeviceType) => {
    setCurrentDevice(prev => {
      const updated = { ...prev, deviceName: name, deviceType: type };
      localStorage.setItem('statesync_device_name', name);
      localStorage.setItem('statesync_device_type', type);
      return updated;
    });
  }, []);

  // Set network state
  const setNetworkState = useCallback((net: NetworkState) => {
    setNetworkStateState(net);
    if (syncMeshRef.current) {
      syncMeshRef.current.setNetworkState(net);
    }
  }, []);

  // Remote state handler with 3-Way Merge
  const handleRemoteStateUpdate = useCallback((remoteState: OperationalState, fromDevice: string) => {
    console.log(`[StateSync] Incoming state update from ${fromDevice} (v${remoteState.meta.version})`);

    setState(localState => {
      // Check if concurrent divergent edit occurred
      if (
        localState.meta.version !== remoteState.meta.version &&
        localState.unsavedWork.uncommittedEditsCount > 0
      ) {
        // Run 3-Way Merge
        const mergeResult = ConflictResolver.threeWayMerge(baseStateRef.current, localState, remoteState);

        if (mergeResult.hasConflicts) {
          console.warn('[StateSync] Concurrent conflict detected during 3-way merge:', mergeResult.conflicts);
          setConflicts(prev => [...prev, ...mergeResult.conflicts]);
          setSaveStatus('conflict');
          // Return merged candidate with local preserved for non-conflicting parts
          return mergeResult.mergedState;
        } else {
          console.log('[StateSync] Clean 3-way merge auto-resolved:', mergeResult.autoResolvedFields);
          baseStateRef.current = JSON.parse(JSON.stringify(mergeResult.mergedState));
          return mergeResult.mergedState;
        }
      }

      // No conflict: display cross-device handoff notice
      const nl = generateNaturalLanguageContext(remoteState, fromDevice);
      setHandoffNotice({
        fromDevice: {
          deviceId: remoteState.meta.lastModifiedByDeviceId,
          deviceName: fromDevice,
          deviceType: remoteState.ui.viewport.deviceType || 'tablet',
          browser: 'Remote Browser',
          os: 'Remote OS',
          lastActive: remoteState.meta.lastModifiedAt,
          isCurrentDevice: false,
          networkState: 'online'
        },
        previousState: remoteState,
        headline: nl.headline,
        subheadline: nl.subheadline,
        details: nl.details,
        offlineModifications: remoteState.unsavedWork.uncommittedEditsCount
      });

      baseStateRef.current = JSON.parse(JSON.stringify(remoteState));
      return remoteState;
    });
  }, []);

  // Central dispatch method for updating state
  const updateState = useCallback((
    updater: (prev: OperationalState) => OperationalState,
    description = 'State mutation',
    path?: string
  ) => {
    setState(prev => {
      const next = updater(JSON.parse(JSON.stringify(prev)));
      next.meta.version += 1;
      next.meta.lamportClock += 1;
      next.meta.lastModifiedByDeviceId = currentDevice.deviceId;
      next.meta.lastModifiedByDeviceName = currentDevice.deviceName;
      next.meta.lastModifiedAt = Date.now();

      // Broadcast and persist
      if (syncMeshRef.current) {
        syncMeshRef.current.broadcastState(next);
      } else {
        persistence.saveSnapshot(next);
      }

      // Record in TimeMachine
      timeMachineRef.current.recordCheckpoint(next, description, path || 'Operational edit');
      setCheckpoints(timeMachineRef.current.getCheckpoints());

      return next;
    });
  }, [currentDevice]);

  // Shortcut to update specific path
  const updatePath = useCallback((path: string, value: any, description?: string) => {
    updateState(prev => applyPathUpdate(prev, path, value), description || `Updated ${path}`, path);
  }, [updateState]);

  // Conflict resolution handler
  const resolveConflict = useCallback((
    conflictId: string, 
    choice: 'keep_local' | 'keep_remote' | 'merge_both' | 'fork'
  ) => {
    const targetConflict = conflicts.find(c => c.id === conflictId);
    if (!targetConflict) return;

    setState(prev => {
      const resolved = ConflictResolver.resolveConflict(prev, targetConflict, choice);
      if (syncMeshRef.current) {
        syncMeshRef.current.broadcastState(resolved);
      }
      baseStateRef.current = JSON.parse(JSON.stringify(resolved));
      return resolved;
    });

    setConflicts(prev => prev.filter(c => c.id !== conflictId));
    setSaveStatus('saved');
  }, [conflicts]);

  // Accept cross-device handoff
  const acceptHandoff = useCallback(() => {
    if (handoffNotice) {
      setState(handoffNotice.previousState);
      setHandoffNotice(null);
      // Restore viewport and selections smoothly
      setTimeout(() => restoreViewportAndFocus(), 100);
    }
  }, [handoffNotice]);

  const dismissHandoff = useCallback(() => {
    setHandoffNotice(null);
  }, []);

  // Smooth scroll and focus restoration animation
  const restoreViewportAndFocus = useCallback(() => {
    const container = document.getElementById(state.ui.scrollPosition.containerId) || window;
    const targetScroll = state.ui.scrollPosition.scrollTop;
    
    if (container && 'scrollTo' in container) {
      container.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }

    // Flash selected widget highlight
    if (state.selection.selectedWidgetIds.length > 0) {
      const el = document.getElementById(`widget-${state.selection.selectedWidgetIds[0]}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-4', 'ring-indigo-400', 'animate-pulse');
        setTimeout(() => {
          el.classList.remove('ring-4', 'ring-indigo-400', 'animate-pulse');
        }, 2500);
      }
    }
  }, [state]);

  // Restore from TimeMachine checkpoint
  const restoreCheckpoint = useCallback((checkpointId: string) => {
    const cp = timeMachineRef.current.getCheckpointById(checkpointId);
    if (cp) {
      updateState(() => JSON.parse(JSON.stringify(cp.stateSnapshot)), `Reverted to: ${cp.label}`);
    }
  }, [updateState]);

  // Chaos Monkey Hooks
  const simulateCrash = useCallback(() => {
    // Write state to WAL immediately
    persistence.saveWAL(state);
    // Reload page to demonstrate instant state resumption
    window.location.reload();
  }, [state]);

  const simulateConcurrentConflict = useCallback(() => {
    // Injects a deliberate conflict from a simulated second device (e.g. iPad Pro)
    const simulatedRemoteState: OperationalState = JSON.parse(JSON.stringify(state));
    simulatedRemoteState.meta.lastModifiedByDeviceId = 'dev_simulated_ipad';
    simulatedRemoteState.meta.lastModifiedByDeviceName = 'iPad Pro (Design Review)';
    simulatedRemoteState.meta.version += 2;
    simulatedRemoteState.meta.lastModifiedAt = Date.now();
    simulatedRemoteState.unsavedWork.dashboardTitle = 'Enterprise ARR Acceleration Matrix 2026';
    simulatedRemoteState.workflow.currentStep = 4; // Advanced to stage 4

    // Trigger 3-way merge
    handleRemoteStateUpdate(simulatedRemoteState, 'iPad Pro (Design Review)');
  }, [state, handleRemoteStateUpdate]);

  const simulateDeviceHandoffTrigger = useCallback(() => {
    const fakeRemote: OperationalState = JSON.parse(JSON.stringify(state));
    fakeRemote.meta.lastModifiedByDeviceId = 'dev_macbook_pro_demo';
    fakeRemote.meta.lastModifiedByDeviceName = 'MacBook Pro 16" (Studio A)';
    fakeRemote.workflow.currentStep = 3;
    fakeRemote.unsavedWork.uncommittedEditsCount = 5;

    const nl = generateNaturalLanguageContext(fakeRemote, 'MacBook Pro 16" (Studio A)');
    setHandoffNotice({
      fromDevice: {
        deviceId: 'dev_macbook_pro_demo',
        deviceName: 'MacBook Pro 16" (Studio A)',
        deviceType: 'desktop',
        browser: 'Chrome 128',
        os: 'macOS Sonoma',
        lastActive: Date.now() - 34000,
        isCurrentDevice: false,
        networkState: 'online'
      },
      previousState: fakeRemote,
      headline: nl.headline,
      subheadline: nl.subheadline,
      details: nl.details,
      offlineModifications: 5
    });
  }, [state]);

  const simulateStaleReturnDays = useCallback((days: number) => {
    const staleState: OperationalState = JSON.parse(JSON.stringify(state));
    staleState.meta.lastModifiedAt = Date.now() - (days * 24 * 60 * 60 * 1000);
    const nl = generateNaturalLanguageContext(staleState, currentDevice.deviceName);
    setHandoffNotice({
      fromDevice: currentDevice,
      previousState: staleState,
      headline: `Welcome back! You were working on "${state.unsavedWork.dashboardTitle}" ${days} days ago`,
      subheadline: `You left off at Stage ${state.workflow.currentStep} with ${state.unsavedWork.uncommittedEditsCount} uncommitted changes.`,
      details: [
        `Workflow paused at Stage ${state.workflow.currentStep} (${state.workflow.pipelineStatus})`,
        ...nl.details
      ],
      offlineModifications: state.unsavedWork.uncommittedEditsCount
    });
  }, [state, currentDevice]);

  const resetAll = useCallback(() => {
    persistence.clearAll();
    const clean = createDefaultState(currentDevice.deviceId, currentDevice.deviceName);
    setState(clean);
    baseStateRef.current = JSON.parse(JSON.stringify(clean));
    setConflicts([]);
    setHandoffNotice(null);
    timeMachineRef.current.clear();
    timeMachineRef.current.recordCheckpoint(clean, 'Session Reset', 'Reset to clean initial operational state');
    setCheckpoints(timeMachineRef.current.getCheckpoints());
  }, [currentDevice]);

  return (
    <StateContext.Provider value={{
      state,
      updateState,
      updatePath,
      currentDevice,
      setDeviceDetails,
      networkState,
      setNetworkState,
      connectedDevices,
      conflicts,
      resolveConflict,
      handoffNotice,
      acceptHandoff,
      dismissHandoff,
      timeMachine: timeMachineRef.current,
      checkpoints,
      restoreCheckpoint,
      restoreViewportAndFocus,
      isDualSimulator,
      setIsDualSimulator,
      simulateCrash,
      simulateConcurrentConflict,
      simulateDeviceHandoffTrigger,
      simulateStaleReturnDays,
      resetAll,
      saveStatus
    }}>
      {children}
    </StateContext.Provider>
  );
};

export const useOperationalState = () => {
  const context = useContext(StateContext);
  if (!context) {
    throw new Error('useOperationalState must be used within a StateProvider');
  }
  return context;
};

