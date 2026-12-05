// ========================================================
// Dual-Layer Offline Persistence (IndexedDB + LocalStorage WAL)
// ========================================================
import { OperationalState, OperationalDelta } from '../types';

const DB_NAME = 'StateSyncDB_v1';
const STORE_SNAPSHOTS = 'operational_snapshots';
const STORE_OUTBOX = 'offline_outbox';
const LOCALSTORAGE_KEY = 'statesync_active_operational_state';
const WAL_KEY = 'statesync_write_ahead_log';

class PersistenceEngine {
  private dbPromise: Promise<IDBDatabase> | null = null;
  private latestStateGetter: (() => OperationalState) | null = null;

  constructor() {
    this.initIndexedDB();
    this.setupCrashGuard();
  }

  public registerLatestStateGetter(getter: () => OperationalState): void {
    this.latestStateGetter = getter;
  }

  private initIndexedDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !window.indexedDB) {
        reject(new Error('IndexedDB not supported in this environment'));
        return;
      }

      const request = window.indexedDB.open(DB_NAME, 1);

      request.onupgradeneeded = (event: any) => {
        const db = event.target.result as IDBDatabase;
        if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
          db.createObjectStore(STORE_SNAPSHOTS, { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains(STORE_OUTBOX)) {
          const store = db.createObjectStore(STORE_OUTBOX, { keyPath: 'id' });
          store.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    return this.dbPromise;
  }

  // Crash guard: hooks beforeunload and visibilitychange to synchronously flush WAL to localStorage
  private setupCrashGuard() {
    if (typeof window === 'undefined') return;

    const flushLatest = (reason: string) => {
      if (this.latestStateGetter) {
        this.saveWAL(this.latestStateGetter());
      }
      console.log(`[StateSync WAL] Crash guard triggered: ${reason}`);
    };

    window.addEventListener('beforeunload', () => flushLatest('beforeunload'));
    window.addEventListener('pagehide', () => flushLatest('pagehide'));

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') {
        flushLatest('visibilitychange:hidden');
      }
    });
  }

  // Fast synchronous write to LocalStorage (acts as immediate Write-Ahead Log)
  public saveWAL(state: OperationalState): void {
    try {
      localStorage.setItem(LOCALSTORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(WAL_KEY, JSON.stringify({
        timestamp: Date.now(),
        version: state.meta.version,
        lamport: state.meta.lamportClock,
        uncommittedCount: state.unsavedWork.uncommittedEditsCount
      }));
    } catch (e) {
      console.warn('[StateSync] LocalStorage WAL save failed:', e);
    }
  }

  // Async IndexedDB snapshot write
  public async saveSnapshot(state: OperationalState): Promise<void> {
    // Synchronously write to WAL first
    this.saveWAL(state);

    try {
      const db = await this.initIndexedDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_SNAPSHOTS, 'readwrite');
        const store = tx.objectStore(STORE_SNAPSHOTS);
        const record = {
          id: state.meta.sessionId,
          state,
          timestamp: Date.now()
        };
        store.put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch (err) {
      console.warn('[StateSync] IndexedDB snapshot save fallback to LocalStorage:', err);
    }
  }

  // Restore latest state from IndexedDB or LocalStorage fallback
  public async loadLatestState(): Promise<OperationalState | null> {
    // Check LocalStorage WAL first for fastest immediate hydrate
    try {
      const local = localStorage.getItem(LOCALSTORAGE_KEY);
      if (local) {
        const parsed = JSON.parse(local) as OperationalState;
        return parsed;
      }
    } catch (e) {
      console.warn('[StateSync] Failed reading WAL from LocalStorage', e);
    }

    try {
      const db = await this.initIndexedDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
        const store = tx.objectStore(STORE_SNAPSHOTS);
        const req = store.getAll();
        req.onsuccess = () => {
          const all = req.result;
          if (all && all.length > 0) {
            // Sort by timestamp desc
            all.sort((a, b) => b.timestamp - a.timestamp);
            resolve(all[0].state);
          } else {
            resolve(null);
          }
        };
        req.onerror = () => resolve(null);
      });
    } catch (err) {
      return null;
    }
  }

  // Offline Outbox management
  public async queueOfflineDelta(delta: OperationalDelta): Promise<void> {
    try {
      const db = await this.initIndexedDB();
      const tx = db.transaction(STORE_OUTBOX, 'readwrite');
      tx.objectStore(STORE_OUTBOX).put(delta);
    } catch (e) {
      // LocalStorage queue fallback
      const q = JSON.parse(localStorage.getItem('statesync_offline_queue') || '[]');
      q.push(delta);
      localStorage.setItem('statesync_offline_queue', JSON.stringify(q));
    }
  }

  public async getOfflineDeltas(): Promise<OperationalDelta[]> {
    try {
      const db = await this.initIndexedDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_OUTBOX, 'readonly');
        const store = tx.objectStore(STORE_OUTBOX);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      });
    } catch (e) {
      return JSON.parse(localStorage.getItem('statesync_offline_queue') || '[]');
    }
  }

  public async clearOfflineDeltas(): Promise<void> {
    try {
      const db = await this.initIndexedDB();
      const tx = db.transaction(STORE_OUTBOX, 'readwrite');
      tx.objectStore(STORE_OUTBOX).clear();
    } catch (e) {
      localStorage.removeItem('statesync_offline_queue');
    }
  }

  public clearAll(): void {
    localStorage.removeItem(LOCALSTORAGE_KEY);
    localStorage.removeItem(WAL_KEY);
    localStorage.removeItem('statesync_offline_queue');
    this.initIndexedDB()
      .then(db => {
        const tx = db.transaction([STORE_SNAPSHOTS, STORE_OUTBOX], 'readwrite');
        tx.objectStore(STORE_SNAPSHOTS).clear();
        tx.objectStore(STORE_OUTBOX).clear();
      })
      .catch(() => {});
  }
}

export const persistence = new PersistenceEngine();

