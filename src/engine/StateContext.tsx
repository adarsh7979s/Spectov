// ========================================================
// StateSync Central React Context & Reactive Provider
// ========================================================
import React, { createContext, useContext, useState, useEffect, useRef, useMemo, useCallback } from 'react';
import type {
  OperationalState,
  DeviceInfo,
  NetworkState,
  StateConflict,
  DeviceType
} from '../types/index.ts';
import { createDefaultState } from './defaultState';
import { persistence } from './persistence';
import { SyncMesh } from './syncMesh';
import { ConflictResolver } from './conflictResolver';
import { TimeMachine, type HistoryCheckpoint } from './timeMachine';
import { generateNaturalLanguageContext, applyPathUpdate } from './capture';
import { extractPortableStateFromLocation, clearPortableHashFromUrl } from './portableState';

// Generate or retrieve persistent local device ID
function getOrInitDeviceId(): { id: string; name: string; type: DeviceType } {
  let devId = localStorage.getItem('statesync_device_id');
  let devName = localStorage.getItem('statesync_device_name');
  let devType = (localStorage.getItem('statesync_device_type') as DeviceType) || 'desktop';

  if (!devId) {
    devId = 'dev_' + Math.random().toString(36).substring(2, 8);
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

export interface HandoffPrompt {
  fromDevice: DeviceInfo;
  previousState: OperationalState;
  headline: string;
  subheadline: string;
  details: string[];
  offlineModifications: number;
  source?: 'wal' | 'magic_link' | 'mesh' | 'stale_return';
}

export interface ResurrectionReport {
  source: 'wal' | 'magic_link' | 'handoff' | 'stale_return';
  recoveryMs: number;
  payloadBytes: number;
  restoredAt: number;
  preservedItems: string[];
}

interface DeviceOverride {
  deviceId: string;
  deviceName: string;
}

interface StateContextType {
  state: OperationalState;
  updateState: (
    updater: (prev: OperationalState) => OperationalState,
    description?: string,
    path?: string,
    deviceOverride?: DeviceOverride
  ) => void;
  updatePath: (path: string, value: unknown, description?: string) => void;
  currentDevice: DeviceInfo;
  setDeviceDetails: (name: string, type: DeviceType) => void;
  networkState: NetworkState;
  setNetworkState: (net: NetworkState) => void;
  connectedDevices: DeviceInfo[];
  conflicts: StateConflict[];
  injectConflict: (conflict: StateConflict) => void;
  resolveConflict: (conflictId: string, choice: 'keep_local' | 'keep_remote' | 'merge_both' | 'fork') => void;
  handoffNotice: HandoffPrompt | null;
  acceptHandoff: () => void;
  dismissHandoff: () => void;
  resurrectionReport: ResurrectionReport | null;
  isReplayingResurrection: boolean;
  replayStepIndex: number;
  triggerResurrectionReplay: () => void;
  dismissResurrectionReport: () => void;
  checkpoints: HistoryCheckpoint[];
  restoreCheckpoint: (checkpointId: string) => void;
  restoreViewportAndFocus: (targetState?: OperationalState) => void;
  isDualSimulator: boolean;
  setIsDualSimulator: (val: boolean) => void;
  simulateCrash: () => void;
  simulateConcurrentConflict: () => void;
  simulateDeviceHandoffTrigger: () => void;
  simulateStaleReturnDays: (days: number) => void;
  resetAll: () => void;
  saveStatus: 'saved' | 'saving' | 'offline_queued' | 'conflict';
}

const StateContext = createContext<StateContextType | null>(null);

const JOB_MILESTONES: Array<{ min: number; text: string }> = [
  { min: 0, text: 'Extracting Stripe subscription events & invoice ledger...' },
  { min: 70, text: 'Computing 90-day retention cohort matrix...' },
  { min: 82, text: 'Reconciling HubSpot enterprise pipeline ARR cohorts...' },
  { min: 92, text: 'Finalizing materialized telemetry views...' },
  { min: 100, text: 'Aggregation pipeline complete and verified.' }
];

function getJobStageText(progress: number): string {
  let desc = JOB_MILESTONES[0].text;
  for (const m of JOB_MILESTONES) {
    if (progress >= m.min) desc = m.text;
  }
  return `${desc} (${progress}%)`;
}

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

  const [state, setState] = useState<OperationalState>(() =>
    createDefaultState(initialDev.id, initialDev.name)
  );
  const stateRef = useRef<OperationalState>(state);
  const preHandoffStateRef = useRef<OperationalState | null>(null);

  const [networkState, setNetworkStateState] = useState<NetworkState>('online');
  const [connectedDevices, setConnectedDevices] = useState<DeviceInfo[]>([]);
  const [conflicts, setConflicts] = useState<StateConflict[]>([]);
  const [handoffNotice, setHandoffNotice] = useState<HandoffPrompt | null>(null);
  const [resurrectionReport, setResurrectionReport] = useState<ResurrectionReport | null>(null);
  const [isReplayingResurrection, setIsReplayingResurrection] = useState(false);
  const [replayStepIndex, setReplayStepIndex] = useState(-1);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'offline_queued' | 'conflict'>('saved');
  const [isDualSimulator, setIsDualSimulator] = useState<boolean>(false);

  const timeMachineRef = useRef<TimeMachine | null>(null);
  if (!timeMachineRef.current) {
    timeMachineRef.current = new TimeMachine(state);
  }
  const [checkpoints, setCheckpoints] = useState<HistoryCheckpoint[]>(() =>
    timeMachineRef.current ? timeMachineRef.current.getCheckpoints() : []
  );

  const baseStateRef = useRef<OperationalState>(JSON.parse(JSON.stringify(state)));
  const syncMeshRef = useRef<SyncMesh | null>(null);
  const currentDeviceRef = useRef<DeviceInfo>(currentDevice);

  // Register crash-guard getter so beforeunload/visibilitychange flushes exact latest state
  useEffect(() => {
    persistence.registerLatestStateGetter(() => stateRef.current);
  }, []);

  const restoreViewportAndFocus = useCallback((targetState?: OperationalState) => {
    const active = targetState || stateRef.current;
    const container = document.getElementById(active.ui.scrollPosition.containerId) || window;
    const targetScroll = active.ui.scrollPosition.scrollTop;

    if (container && 'scrollTo' in container) {
      container.scrollTo({ top: targetScroll, behavior: 'smooth' });
    }

    if (active.selection.selectedWidgetIds.length > 0) {
      const el = document.getElementById(`widget-${active.selection.selectedWidgetIds[0]}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-4', 'ring-indigo-400', 'animate-pulse');
        setTimeout(() => {
          el.classList.remove('ring-4', 'ring-indigo-400', 'animate-pulse');
        }, 2500);
      }
    }
  }, []);

  const triggerResurrectionReplay = useCallback(() => {
    setIsReplayingResurrection(true);
    setReplayStepIndex(0);
  }, []);

  // Animate step-by-step resurrection spotlight when active
  useEffect(() => {
    if (!isReplayingResurrection) return;
    if (replayStepIndex >= 4) {
      restoreViewportAndFocus(stateRef.current);
      const doneTimer = setTimeout(() => {
        setIsReplayingResurrection(false);
        setReplayStepIndex(-1);
      }, 1400);
      return () => clearTimeout(doneTimer);
    }

    const timer = setTimeout(() => {
      setReplayStepIndex(prev => prev + 1);
    }, 650);
    return () => clearTimeout(timer);
  }, [isReplayingResurrection, replayStepIndex, restoreViewportAndFocus]);

  const buildResurrectionReport = useCallback(
    (restored: OperationalState, source: ResurrectionReport['source'], startMs: number): ResurrectionReport => {
      const elapsed = Math.max(1, Math.round((performance.now() - startMs) * 10) / 10);
      const bytes = new Blob([JSON.stringify(restored)]).size;
      const preservedItems: string[] = [
        `Workflow Stage ${restored.workflow.currentStep} restored`,
        `${restored.unsavedWork.widgets.length} canvas widgets (${restored.unsavedWork.widgets.filter(w => w.isDraft).length} unsaved drafts)`,
        `${restored.temporaryCalculations.formulas.length} live calculation formulas`,
        `Viewport scroll (${Math.round(restored.ui.scrollPosition.scrollTop)}px) & selection`
      ];
      if (restored.partiallyCompletedActions.inFlightJob) {
        preservedItems.push(
          `In-flight job "${restored.partiallyCompletedActions.inFlightJob.name}" at ${restored.partiallyCompletedActions.inFlightJob.progress}%`
        );
      }
      return {
        source,
        recoveryMs: elapsed,
        payloadBytes: bytes,
        restoredAt: Date.now(),
        preservedItems
      };
    },
    []
  );

  // Remote state handler with 3-Way Merge (pure outside React updaters)
  const handleRemoteStateUpdate = useCallback((remoteState: OperationalState, fromDevice: string) => {
    console.log(`[StateSync] Incoming state update from ${fromDevice} (v${remoteState.meta.version})`);
    const localState = stateRef.current;

    const hasLocalDivergence =
      localState.meta.version !== remoteState.meta.version &&
      JSON.stringify(localState) !== JSON.stringify(baseStateRef.current) &&
      localState.unsavedWork.uncommittedEditsCount > 0;

    if (hasLocalDivergence) {
      const mergeResult = ConflictResolver.threeWayMerge(baseStateRef.current, localState, remoteState);

      if (mergeResult.hasConflicts) {
        console.warn('[StateSync] Concurrent conflict detected during 3-way merge:', mergeResult.conflicts);
        stateRef.current = mergeResult.mergedState;
        setState(mergeResult.mergedState);
        setConflicts(prev => [...prev, ...mergeResult.conflicts]);
        setSaveStatus('conflict');
        return;
      }

      console.log('[StateSync] Clean 3-way merge auto-resolved:', mergeResult.autoResolvedFields);
      stateRef.current = mergeResult.mergedState;
      baseStateRef.current = JSON.parse(JSON.stringify(mergeResult.mergedState));
      setState(mergeResult.mergedState);
      persistence.saveSnapshot(mergeResult.mergedState);
      return;
    }

    // No conflict: preserve pre-handoff snapshot so "Keep Clean Slate" can revert if desired
    preHandoffStateRef.current = JSON.parse(JSON.stringify(localState));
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
      offlineModifications: remoteState.unsavedWork.uncommittedEditsCount,
      source: 'mesh'
    });

    stateRef.current = remoteState;
    baseStateRef.current = JSON.parse(JSON.stringify(remoteState));
    setState(remoteState);
    persistence.saveSnapshot(remoteState);
  }, []);

  // Initialize SyncMesh and hydrate from Magic Link or Crash-Proof WAL on mount
  useEffect(() => {
    const bootStart = performance.now();
    const mesh = new SyncMesh(currentDeviceRef.current);
    syncMeshRef.current = mesh;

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
      setSaveStatus(net === 'offline' ? 'offline_queued' : 'saved');
    });

    // 1. Check Magic Resume Link (#resume=...) first
    const portable = extractPortableStateFromLocation();
    if (portable.state) {
      const hydrated = portable.state;
      clearPortableHashFromUrl();
      stateRef.current = hydrated;
      baseStateRef.current = JSON.parse(JSON.stringify(hydrated));
      setState(hydrated);
      persistence.saveSnapshot(hydrated);
      mesh.requestLatestState(hydrated.meta.sessionId);

      timeMachineRef.current?.recordCheckpoint(
        hydrated,
        'Resumed via Magic Resume Link',
        `Imported exact state from ${hydrated.meta.lastModifiedByDeviceName}`,
        true
      );
      if (timeMachineRef.current) setCheckpoints(timeMachineRef.current.getCheckpoints());

      const nl = generateNaturalLanguageContext(hydrated, hydrated.meta.lastModifiedByDeviceName);
      setHandoffNotice({
        fromDevice: {
          deviceId: hydrated.meta.lastModifiedByDeviceId,
          deviceName: hydrated.meta.lastModifiedByDeviceName,
          deviceType: hydrated.ui.viewport.deviceType || 'desktop',
          browser: 'Remote Browser',
          os: 'Remote OS',
          lastActive: hydrated.meta.lastModifiedAt,
          isCurrentDevice: false,
          networkState: 'online'
        },
        previousState: hydrated,
        headline: nl.headline,
        subheadline: nl.subheadline,
        details: nl.details,
        offlineModifications: hydrated.unsavedWork.uncommittedEditsCount,
        source: 'magic_link'
      });
      setResurrectionReport(buildResurrectionReport(hydrated, 'magic_link', bootStart));
      setTimeout(() => restoreViewportAndFocus(hydrated), 250);
    } else {
      // 2. Hydrate from IndexedDB / LocalStorage WAL
      persistence.loadLatestState().then((stored) => {
        if (!stored) {
          if (portable.sessionId) {
            mesh.requestLatestState(portable.sessionId);
          }
          return;
        }
        console.log('[StateSync] Successfully hydrated operational state from persistence');
        stateRef.current = stored;
        baseStateRef.current = JSON.parse(JSON.stringify(stored));
        setState(stored);

        timeMachineRef.current?.recordCheckpoint(
          stored,
          'Restored from Crash-Proof WAL',
          'Recovered exact state after restart/tab reopen',
          true
        );
        if (timeMachineRef.current) setCheckpoints(timeMachineRef.current.getCheckpoints());

        setResurrectionReport(buildResurrectionReport(stored, 'wal', bootStart));

        const elapsedMs = Date.now() - stored.meta.lastModifiedAt;
        const elapsedDays = Math.floor(elapsedMs / (24 * 60 * 60 * 1000));
        const isDifferentDevice = stored.meta.lastModifiedByDeviceId !== currentDeviceRef.current.deviceId;

        if (isDifferentDevice || elapsedDays >= 1) {
          const nl = generateNaturalLanguageContext(stored, stored.meta.lastModifiedByDeviceName);
          const isStale = !isDifferentDevice && elapsedDays >= 1;
          setHandoffNotice({
            fromDevice: {
              deviceId: stored.meta.lastModifiedByDeviceId,
              deviceName: stored.meta.lastModifiedByDeviceName,
              deviceType: stored.ui.viewport.deviceType || 'tablet',
              browser: isStale ? currentDeviceRef.current.browser : 'Safari',
              os: isStale ? currentDeviceRef.current.os : 'iOS',
              lastActive: stored.meta.lastModifiedAt,
              isCurrentDevice: !isDifferentDevice,
              networkState: 'online'
            },
            previousState: stored,
            headline: isStale
              ? `Welcome back! You were working on "${stored.unsavedWork.dashboardTitle}" ${elapsedDays} day${elapsedDays > 1 ? 's' : ''} ago`
              : nl.headline,
            subheadline: isStale
              ? `You left off at Stage ${stored.workflow.currentStep} with ${stored.unsavedWork.uncommittedEditsCount} uncommitted changes.`
              : nl.subheadline,
            details: nl.details,
            offlineModifications: stored.unsavedWork.uncommittedEditsCount,
            source: isStale ? 'stale_return' : 'wal'
          });
        }
      });
    }

    return () => {
      mesh.destroy();
    };
  }, [buildResurrectionReport, handleRemoteStateUpdate, restoreViewportAndFocus]);

  // Central dispatch method (pure state update, side effects executed once)
  const updateState = useCallback(
    (
      updater: (prev: OperationalState) => OperationalState,
      description = 'State mutation',
      path?: string,
      deviceOverride?: DeviceOverride
    ) => {
      const prev = stateRef.current;
      const next = updater(JSON.parse(JSON.stringify(prev)));
      next.meta.version += 1;
      next.meta.lamportClock += 1;
      next.meta.lastModifiedByDeviceId = deviceOverride?.deviceId ?? currentDeviceRef.current.deviceId;
      next.meta.lastModifiedByDeviceName = deviceOverride?.deviceName ?? currentDeviceRef.current.deviceName;
      next.meta.lastModifiedAt = Date.now();

      stateRef.current = next;
      setState(next);

      if (syncMeshRef.current) {
        syncMeshRef.current.broadcastState(next);
      } else {
        persistence.saveSnapshot(next);
      }

      if (timeMachineRef.current) {
        timeMachineRef.current.recordCheckpoint(next, description, path || 'Operational edit');
        setCheckpoints(timeMachineRef.current.getCheckpoints());
      }
    },
    []
  );

  // Stage 5 live resumable background job ticker
  const inFlightStatus = state.partiallyCompletedActions.inFlightJob?.status;
  useEffect(() => {
    if (inFlightStatus !== 'running') return;
    const timer = setInterval(() => {
      const currentJob = stateRef.current.partiallyCompletedActions.inFlightJob;
      if (!currentJob || currentJob.status !== 'running') return;
      if (currentJob.progress >= 100) return;

      const nextProgress = Math.min(100, currentJob.progress + 4);
      updateState(
        prev => {
          if (prev.partiallyCompletedActions.inFlightJob) {
            prev.partiallyCompletedActions.inFlightJob.progress = nextProgress;
            prev.partiallyCompletedActions.inFlightJob.stageDescription = getJobStageText(nextProgress);
            if (nextProgress >= 100) {
              prev.partiallyCompletedActions.inFlightJob.status = 'completed';
            }
          }
          return prev;
        },
        nextProgress >= 100
          ? 'In-flight pipeline completed (100%)'
          : `Background pipeline progress (${nextProgress}%)`,
        'partiallyCompletedActions.inFlightJob'
      );
    }, 1200);

    return () => clearInterval(timer);
  }, [inFlightStatus, updateState]);

  const setDeviceDetails = useCallback((name: string, type: DeviceType) => {
    const updated: DeviceInfo = {
      ...currentDeviceRef.current,
      deviceName: name,
      deviceType: type
    };
    currentDeviceRef.current = updated;
    setCurrentDevice(updated);
    localStorage.setItem('statesync_device_name', name);
    localStorage.setItem('statesync_device_type', type);
    syncMeshRef.current?.updateDevice(updated, stateRef.current.meta.sessionId);
  }, []);

  const setNetworkState = useCallback((net: NetworkState) => {
    setNetworkStateState(net);
    syncMeshRef.current?.setNetworkState(net);
  }, []);

  const updatePath = useCallback(
    (path: string, value: unknown, description?: string) => {
      updateState(prev => applyPathUpdate(prev, path, value), description || `Updated ${path}`, path);
    },
    [updateState]
  );

  const injectConflict = useCallback((conflict: StateConflict) => {
    setConflicts(prev => [...prev, conflict]);
    setSaveStatus('conflict');
  }, []);

  const resolveConflict = useCallback(
    (conflictId: string, choice: 'keep_local' | 'keep_remote' | 'merge_both' | 'fork') => {
      const targetConflict = conflicts.find(c => c.id === conflictId);
      if (!targetConflict) return;

      const resolved = ConflictResolver.resolveConflict(stateRef.current, targetConflict, choice);
      stateRef.current = resolved;
      baseStateRef.current = JSON.parse(JSON.stringify(resolved));
      setState(resolved);

      if (syncMeshRef.current) {
        syncMeshRef.current.broadcastState(resolved);
      } else {
        persistence.saveSnapshot(resolved);
      }

      if (timeMachineRef.current) {
        timeMachineRef.current.recordCheckpoint(
          resolved,
          `Conflict Resolved (${choice})`,
          `Reconciled ${targetConflict.fieldLabel}`
        );
        setCheckpoints(timeMachineRef.current.getCheckpoints());
      }

      const remaining = conflicts.filter(c => c.id !== conflictId);
      setConflicts(remaining);
      setSaveStatus(remaining.length > 0 ? 'conflict' : networkState === 'offline' ? 'offline_queued' : 'saved');
    },
    [conflicts, networkState]
  );

  const acceptHandoff = useCallback(() => {
    if (!handoffNotice) return;
    const accepted = handoffNotice.previousState;
    stateRef.current = accepted;
    baseStateRef.current = JSON.parse(JSON.stringify(accepted));
    setState(accepted);
    persistence.saveSnapshot(accepted);
    preHandoffStateRef.current = null;
    setHandoffNotice(null);
    triggerResurrectionReplay();
  }, [handoffNotice, triggerResurrectionReplay]);

  const dismissHandoff = useCallback(() => {
    if (preHandoffStateRef.current) {
      const reverted = preHandoffStateRef.current;
      stateRef.current = reverted;
      setState(reverted);
      persistence.saveSnapshot(reverted);
      preHandoffStateRef.current = null;
    }
    setHandoffNotice(null);
  }, []);

  const dismissResurrectionReport = useCallback(() => {
    setResurrectionReport(null);
  }, []);

  const restoreCheckpoint = useCallback(
    (checkpointId: string) => {
      const cp = timeMachineRef.current?.getCheckpointById(checkpointId);
      if (cp) {
        updateState(() => JSON.parse(JSON.stringify(cp.stateSnapshot)), `Reverted to: ${cp.label}`);
      }
    },
    [updateState]
  );

  // Chaos Monkey Hooks
  const simulateCrash = useCallback(() => {
    persistence.saveWAL(stateRef.current);
    window.location.reload();
  }, []);

  const simulateConcurrentConflict = useCallback(() => {
    const current = stateRef.current;
    // Ensure base diverges so 3-way merge executes even if base === current
    baseStateRef.current = JSON.parse(JSON.stringify(current));
    baseStateRef.current.unsavedWork.dashboardTitle = 'Original Q4 Baseline Dashboard';

    const localEdited = JSON.parse(JSON.stringify(current)) as OperationalState;
    localEdited.unsavedWork.uncommittedEditsCount = Math.max(1, localEdited.unsavedWork.uncommittedEditsCount);
    stateRef.current = localEdited;

    const simulatedRemoteState: OperationalState = JSON.parse(JSON.stringify(current));
    simulatedRemoteState.meta.lastModifiedByDeviceId = 'dev_simulated_ipad';
    simulatedRemoteState.meta.lastModifiedByDeviceName = 'iPad Pro (Design Review)';
    simulatedRemoteState.meta.version += 2;
    simulatedRemoteState.meta.lastModifiedAt = Date.now();
    simulatedRemoteState.unsavedWork.dashboardTitle = 'Enterprise ARR Acceleration Matrix 2026';
    simulatedRemoteState.workflow.currentStep = 4;

    handleRemoteStateUpdate(simulatedRemoteState, 'iPad Pro (Design Review)');
  }, [handleRemoteStateUpdate]);

  const simulateDeviceHandoffTrigger = useCallback(() => {
    const current = stateRef.current;
    const fakeRemote: OperationalState = JSON.parse(JSON.stringify(current));
    fakeRemote.meta.lastModifiedByDeviceId = 'dev_macbook_pro_demo';
    fakeRemote.meta.lastModifiedByDeviceName = 'MacBook Pro 16" (Studio A)';
    fakeRemote.workflow.currentStep = 3;
    fakeRemote.unsavedWork.uncommittedEditsCount = Math.max(5, fakeRemote.unsavedWork.uncommittedEditsCount);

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
      offlineModifications: fakeRemote.unsavedWork.uncommittedEditsCount,
      source: 'mesh'
    });
    setResurrectionReport(buildResurrectionReport(fakeRemote, 'handoff', performance.now() - 4.2));
  }, [buildResurrectionReport]);

  const simulateStaleReturnDays = useCallback(
    (days: number) => {
      const current = stateRef.current;
      const staleState: OperationalState = JSON.parse(JSON.stringify(current));
      staleState.meta.lastModifiedAt = Date.now() - days * 24 * 60 * 60 * 1000;
      const nl = generateNaturalLanguageContext(staleState, currentDeviceRef.current.deviceName);
      setHandoffNotice({
        fromDevice: currentDeviceRef.current,
        previousState: staleState,
        headline: `Welcome back! You were working on "${current.unsavedWork.dashboardTitle}" ${days} days ago`,
        subheadline: `You left off at Stage ${current.workflow.currentStep} with ${current.unsavedWork.uncommittedEditsCount} uncommitted changes.`,
        details: [
          `Workflow paused at Stage ${current.workflow.currentStep} (${current.workflow.pipelineStatus})`,
          ...nl.details
        ],
        offlineModifications: current.unsavedWork.uncommittedEditsCount,
        source: 'stale_return'
      });
      setResurrectionReport(buildResurrectionReport(staleState, 'stale_return', performance.now() - 6.8));
    },
    [buildResurrectionReport]
  );

  const resetAll = useCallback(() => {
    persistence.clearAll();
    const clean = createDefaultState(currentDeviceRef.current.deviceId, currentDeviceRef.current.deviceName);
    stateRef.current = clean;
    baseStateRef.current = JSON.parse(JSON.stringify(clean));
    preHandoffStateRef.current = null;
    setState(clean);
    setConflicts([]);
    setHandoffNotice(null);
    setResurrectionReport(null);
    setSaveStatus('saved');
    if (timeMachineRef.current) {
      timeMachineRef.current.clear();
      timeMachineRef.current.recordCheckpoint(clean, 'Session Reset', 'Reset to clean initial operational state');
      setCheckpoints(timeMachineRef.current.getCheckpoints());
    }
  }, []);

  return (
    <StateContext.Provider
      value={{
        state,
        updateState,
        updatePath,
        currentDevice,
        setDeviceDetails,
        networkState,
        setNetworkState,
        connectedDevices,
        conflicts,
        injectConflict,
        resolveConflict,
        handoffNotice,
        acceptHandoff,
        dismissHandoff,
        resurrectionReport,
        isReplayingResurrection,
        replayStepIndex,
        triggerResurrectionReplay,
        dismissResurrectionReport,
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
      }}
    >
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
