// ========================================================
// Time-Travel & Operational Event Sourcing Engine
// ========================================================
import { OperationalState } from '../types';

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
    if (initialState) {
      this.recordCheckpoint(
        initialState,
        'Initial Session Start',
        'Session bootstrapped on primary device'
      );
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
  }
}

