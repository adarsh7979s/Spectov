// ========================================================
// Real-Time Cross-Device Sync Mesh & Transport Engine
// (WebSockets + BroadcastChannel + Offline Outbox)
// ========================================================
import type { OperationalState, DeviceInfo, NetworkState, StateConflict } from '../types/index.ts';
import { persistence } from './persistence';

export interface SyncMessage {
  type: 
    | 'STATE_UPDATE' 
    | 'STATE_ACK' 
    | 'DEVICE_HELLO' 
    | 'DEVICE_HEARTBEAT' 
    | 'DEVICE_LIST' 
    | 'CONFLICT_TRIGGER' 
    | 'CONFLICT_RESOLVED' 
    | 'SIMULATE_HANDOFF'
    | 'REQUEST_LATEST_STATE';
  senderDeviceId: string;
  senderDeviceName: string;
  payload: any;
  timestamp: number;
}

export type StateUpdateListener = (state: OperationalState, fromDevice: string) => void;
export type ConflictListener = (conflict: StateConflict) => void;
export type DeviceListListener = (devices: DeviceInfo[]) => void;
export type NetworkStateListener = (netState: NetworkState) => void;

export class SyncMesh {
  private ws: WebSocket | null = null;
  private broadcastChannel: BroadcastChannel | null = null;
  private currentDevice: DeviceInfo;
  private sessionId = 'default_session';
  private networkState: NetworkState = 'online';
  private serverUrl: string;
  private isConnecting = false;
  private isDestroyed = false;
  private reconnectTimer: any = null;
  private heartbeatTimer: any = null;
  private registeredDevices: Map<string, DeviceInfo> = new Map();

  // Listeners
  private stateUpdateListeners: Set<StateUpdateListener> = new Set();
  private conflictListeners: Set<ConflictListener> = new Set();
  private deviceListListeners: Set<DeviceListListener> = new Set();
  private networkStateListeners: Set<NetworkStateListener> = new Set();

  constructor(device: DeviceInfo, serverUrl?: string) {
    this.currentDevice = device;
    const loc = typeof window !== 'undefined' ? window.location : null;
    const host = loc ? loc.hostname : 'localhost';
    this.serverUrl = serverUrl || `ws://${host}:3001`;

    this.registeredDevices.set(device.deviceId, device);

    this.initBroadcastChannel();
    this.initWebSocket();
    this.initNetworkWatcher();
    this.startHeartbeat();
  }

  // Same-browser multi-tab synchronization via BroadcastChannel
  private initBroadcastChannel() {
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.broadcastChannel = new BroadcastChannel('statesync_mesh_channel');
        this.broadcastChannel.onmessage = (event) => {
          this.handleIncomingMessage(event.data, 'broadcast');
        };
      } catch (e) {
        console.warn('[SyncMesh] BroadcastChannel not supported:', e);
      }
    }
  }

  // Cross-device network transport via WebSockets
  private initWebSocket() {
    if (typeof window === 'undefined' || this.networkState === 'offline') return;
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) return;

    this.isConnecting = true;
    try {
      this.ws = new WebSocket(this.serverUrl);

      this.ws.onopen = () => {
        console.log('[SyncMesh] Connected to StateSync Cloud Server');
        this.isConnecting = false;

        // Say Hello
        this.sendWireMessage({
          type: 'DEVICE_HELLO',
          senderDeviceId: this.currentDevice.deviceId,
          senderDeviceName: this.currentDevice.deviceName,
          payload: { ...this.currentDevice, sessionId: this.sessionId },
          timestamp: Date.now()
        });

        // Flush any offline outbox mutations accumulated while disconnected
        this.flushOfflineOutbox();
      };

      this.ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as SyncMessage;
          this.handleIncomingMessage(msg, 'websocket');
        } catch (e) {
          console.error('[SyncMesh] Malformed message:', e);
        }
      };

      this.ws.onerror = (e) => {
        // Fallback gracefully without crashing
        this.isConnecting = false;
      };

      this.ws.onclose = () => {
        this.isConnecting = false;
        if (this.networkState !== 'offline') {
          // Retry reconnection with backoff
          clearTimeout(this.reconnectTimer);
          this.reconnectTimer = setTimeout(() => this.initWebSocket(), 3000);
        }
      };
    } catch (err) {
      this.isConnecting = false;
    }
  }

  private initNetworkWatcher() {
    if (typeof window === 'undefined') return;
    window.addEventListener('online', () => {
      console.log('[SyncMesh] System reported ONLINE');
      this.setNetworkState('online');
    });
    window.addEventListener('offline', () => {
      console.log('[SyncMesh] System reported OFFLINE');
      this.setNetworkState('offline');
    });
  }

  private startHeartbeat() {
    this.heartbeatTimer = setInterval(() => {
      if (this.networkState === 'offline') return;

      this.currentDevice.lastActive = Date.now();
      this.sendWireMessage({
        type: 'DEVICE_HEARTBEAT',
        senderDeviceId: this.currentDevice.deviceId,
        senderDeviceName: this.currentDevice.deviceName,
        payload: {
          lastActive: Date.now(),
          networkState: this.networkState
        },
        timestamp: Date.now()
      });
    }, 4000);
  }

  public updateDevice(device: DeviceInfo, sessionId?: string): void {
    this.currentDevice = device;
    if (sessionId) this.sessionId = sessionId;
    this.registeredDevices.set(device.deviceId, device);
    this.sendWireMessage({
      type: 'DEVICE_HELLO',
      senderDeviceId: device.deviceId,
      senderDeviceName: device.deviceName,
      payload: { ...device, sessionId: this.sessionId },
      timestamp: Date.now()
    });
    this.notifyDeviceList();
  }

  public requestLatestState(sessionId: string): void {
    this.sessionId = sessionId;
    this.sendWireMessage({
      type: 'REQUEST_LATEST_STATE',
      senderDeviceId: this.currentDevice.deviceId,
      senderDeviceName: this.currentDevice.deviceName,
      payload: { sessionId },
      timestamp: Date.now()
    });
  }

  // Handle incoming message from WS or BroadcastChannel
  private handleIncomingMessage(msg: SyncMessage, _source: 'websocket' | 'broadcast') {
    // Ignore self-echoes
    if (msg.senderDeviceId === this.currentDevice.deviceId) return;

    // Simulate Flaky network packet drop
    if (this.networkState === 'flaky' && Math.random() < 0.35) {
      console.warn('[SyncMesh Flaky] Dropped incoming message simulated');
      return;
    }

    switch (msg.type) {
      case 'STATE_UPDATE': {
        const incomingState = msg.payload.state as OperationalState;
        this.stateUpdateListeners.forEach(listener => listener(incomingState, msg.senderDeviceName));
        break;
      }
      case 'CONFLICT_TRIGGER': {
        const conflict = msg.payload as StateConflict;
        this.conflictListeners.forEach(listener => listener(conflict));
        break;
      }
      case 'DEVICE_HELLO':
      case 'DEVICE_HEARTBEAT': {
        const devInfo: DeviceInfo = {
          deviceId: msg.senderDeviceId,
          deviceName: msg.senderDeviceName,
          deviceType: msg.payload.deviceType || 'tablet',
          browser: msg.payload.browser || 'Safari Mobile',
          os: msg.payload.os || 'iPadOS',
          lastActive: msg.timestamp,
          isCurrentDevice: false,
          networkState: msg.payload.networkState || 'online'
        };
        this.registeredDevices.set(msg.senderDeviceId, devInfo);
        this.notifyDeviceList();
        break;
      }
      case 'DEVICE_LIST': {
        if (Array.isArray(msg.payload)) {
          msg.payload.forEach((d: DeviceInfo) => {
            if (d.deviceId !== this.currentDevice.deviceId) {
              this.registeredDevices.set(d.deviceId, { ...d, isCurrentDevice: false });
            }
          });
          this.notifyDeviceList();
        }
        break;
      }
    }
  }

  // Broadcast state to all connected devices and tabs
  public broadcastState(state: OperationalState): void {
    // Save to local storage WAL immediately
    persistence.saveSnapshot(state);

    if (this.networkState === 'offline') {
      console.log('[SyncMesh] Device is OFFLINE: queuing mutation in outbox');
      // Queue offline delta
      persistence.queueOfflineDelta({
        id: 'delta_' + Date.now(),
        sessionId: state.meta.sessionId,
        deviceId: this.currentDevice.deviceId,
        deviceName: this.currentDevice.deviceName,
        timestamp: Date.now(),
        lamportClock: state.meta.lamportClock,
        path: 'full_state',
        prevValue: null,
        nextValue: state,
        description: 'Offline state edit'
      });
      return;
    }

    const message: SyncMessage = {
      type: 'STATE_UPDATE',
      senderDeviceId: this.currentDevice.deviceId,
      senderDeviceName: this.currentDevice.deviceName,
      payload: { state },
      timestamp: Date.now()
    };

    // If slow 3G simulation is active, introduce latency
    const delay = this.networkState === 'slow3g' ? 1200 : 0;

    setTimeout(() => {
      this.sendWireMessage(message);
    }, delay);
  }

  private sendWireMessage(msg: SyncMessage): void {
    if (this.isDestroyed) return;
    // BroadcastChannel for instant local tabs
    if (this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage(msg);
      } catch (e) {
        console.warn('[SyncMesh] BroadcastChannel postMessage error:', e);
      }
    }

    // WebSocket for cross-device
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.networkState !== 'offline') {
      try {
        this.ws.send(JSON.stringify(msg));
      } catch (e) {
        console.warn('[SyncMesh] WebSocket send error:', e);
      }
    }
  }

  // Flushes offline queue to server upon reconnecting
  public async flushOfflineOutbox(): Promise<void> {
    const deltas = await persistence.getOfflineDeltas();
    if (deltas.length === 0) return;

    console.log(`[SyncMesh] Flushing ${deltas.length} offline mutations to cloud...`);
    // Load most recent local state to push
    const latest = await persistence.loadLatestState();
    if (latest) {
      this.broadcastState(latest);
    }
    await persistence.clearOfflineDeltas();
  }

  // Network Simulation Controls
  public setNetworkState(net: NetworkState): void {
    this.networkState = net;
    this.currentDevice.networkState = net;
    this.networkStateListeners.forEach(listener => listener(net));

    if (net === 'offline') {
      if (this.ws) {
        try { this.ws.close(); } catch (e) {}
      }
    } else {
      this.initWebSocket();
    }
  }

  public getNetworkState(): NetworkState {
    return this.networkState;
  }

  public getConnectedDevices(): DeviceInfo[] {
    return [
      { ...this.currentDevice, isCurrentDevice: true },
      ...Array.from(this.registeredDevices.values()).filter(d => d.deviceId !== this.currentDevice.deviceId)
    ];
  }

  private notifyDeviceList() {
    const list = this.getConnectedDevices();
    this.deviceListListeners.forEach(listener => listener(list));
  }

  // Event Subscription
  public onStateUpdate(fn: StateUpdateListener): () => void {
    this.stateUpdateListeners.add(fn);
    return () => this.stateUpdateListeners.delete(fn);
  }

  public onConflict(fn: ConflictListener): () => void {
    this.conflictListeners.add(fn);
    return () => this.conflictListeners.delete(fn);
  }

  public onDeviceList(fn: DeviceListListener): () => void {
    this.deviceListListeners.add(fn);
    return () => this.deviceListListeners.delete(fn);
  }

  public onNetworkState(fn: NetworkStateListener): () => void {
    this.networkStateListeners.add(fn);
    return () => this.networkStateListeners.delete(fn);
  }

  public destroy() {
    this.isDestroyed = true;
    clearInterval(this.heartbeatTimer);
    clearTimeout(this.reconnectTimer);
    if (this.broadcastChannel) {
      this.broadcastChannel.close();
      this.broadcastChannel = null;
    }
    if (this.ws) {
      if (this.ws.readyState === WebSocket.OPEN) {
        this.ws.close();
      } else {
        this.ws.onopen = null;
        this.ws.onclose = null;
        this.ws.onerror = null;
      }
      this.ws = null;
    }
  }
}

