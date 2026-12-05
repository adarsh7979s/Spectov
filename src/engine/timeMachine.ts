// ========================================================
// Time-Travel & Operational Event Sourcing Engine
// ========================================================
import type { OperationalState } from '../types/index.ts';

const TIMEMACHINE_STORAGE_KEY = 'statesync_timemachine_checkpoints';

export interface HistoryCheckpoint {
  id: string;
  timestamp: number;
  label: string;
  description: string;
  deviceName: string;
  deviceId: string;
  step: number;
  stateSnapshot: OperationalState;
  isCrashRecoveryPoint?: boolean;
}

export class TimeMachine {
  private checkpoints: HistoryCheckpoint[] = [];
  private maxCheckpoints = 40;

  constructor(initialState?: OperationalState) {
    const hydrated = this.loadFromStorage();
    if (hydrated.length > 0) {
      this.checkpoints = hydrated;
    } else if (initialState) {
      this.recordCheckpoint(
        initialState,
        'Initial Session Start',
        'Session bootstrapped on primary device'
      );
    }
  }

  private loadFromStorage(): HistoryCheckpoint[] {
    if (typeof localStorage === 'undefined') return [];
    try {
      const raw = localStorage.getItem(TIMEMACHINE_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(TIMEMACHINE_STORAGE_KEY, JSON.stringify(this.checkpoints));
    } catch {
      // Ignore quota errors by trimming older checkpoints
      if (this.checkpoints.length > 10) {
        this.checkpoints = this.checkpoints.slice(0, 10);
        try {
          localStorage.setItem(TIMEMACHINE_STORAGE_KEY, JSON.stringify(this.checkpoints));
        } catch {
          // noop
        }
      }
    }
  }

  public recordCheckpoint(
    state: OperationalState,
    label: string,
    description: string,
    isCrashRecoveryPoint = false
  ): HistoryCheckpoint {
    const checkpoint: HistoryCheckpoint = {
      id: 'cp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      timestamp: Date.now(),
      label,
      description,
      deviceName: state.meta.lastModifiedByDeviceName,
      deviceId: state.meta.lastModifiedByDeviceId,
      step: state.workflow.currentStep,
      stateSnapshot: JSON.parse(JSON.stringify(state)),
      isCrashRecoveryPoint
    };

    this.checkpoints.unshift(checkpoint); // Most recent first
    if (this.checkpoints.length > this.maxCheckpoints) {
      this.checkpoints.pop();
    }
    this.saveToStorage();

    return checkpoint;
  }

  public getCheckpoints(): HistoryCheckpoint[] {
    return [...this.checkpoints];
  }

  public getCheckpointById(id: string): HistoryCheckpoint | undefined {
    return this.checkpoints.find(c => c.id === id);
  }

  public clear(): void {
    this.checkpoints = [];
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(TIMEMACHINE_STORAGE_KEY);
    }
  }
}

