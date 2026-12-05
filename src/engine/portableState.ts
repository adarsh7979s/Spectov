// ========================================================
// Portable Operational State URL Encoder ("Magic Resume Link")
// ========================================================
import type { OperationalState } from '../types/index.ts';

const HASH_PREFIX = 'resume=';

function toBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(token: string): Uint8Array {
  const padded = token.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((token.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodePortableState(state: OperationalState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  return toBase64Url(bytes);
}

export function decodePortableState(token: string): OperationalState | null {
  try {
    if (!token || token.length < 16) return null;
    const bytes = fromBase64Url(token);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as OperationalState;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !parsed.meta?.sessionId ||
      !parsed.workflow ||
      !parsed.unsavedWork ||
      !Array.isArray(parsed.unsavedWork.widgets)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function buildMagicResumeUrl(state: OperationalState): string {
  const loc = typeof window !== 'undefined' ? window.location : null;
  const base = loc ? `${loc.origin}${loc.pathname}` : 'http://localhost:5173/';
  const sessionParam = encodeURIComponent(state.meta.sessionId);
  const token = encodePortableState(state);
  return `${base}?session=${sessionParam}#${HASH_PREFIX}${token}`;
}

/**
 * Builds a QR-safe URL guaranteed to stay well within QR Version 40 capacity (~2200 chars),
 * prioritizing the full snapshot and compacting secondary arrays only when needed.
 */
export function buildQrPairingUrl(state: OperationalState): { url: string; isCompact: boolean } {
  const fullUrl = buildMagicResumeUrl(state);
  if (fullUrl.length <= 2200) {
    return { url: fullUrl, isCompact: false };
  }

  const loc = typeof window !== 'undefined' ? window.location : null;
  const base = loc ? `${loc.origin}${loc.pathname}` : 'http://localhost:5173/';
  const sessionParam = encodeURIComponent(state.meta.sessionId);

  const compactedState: OperationalState = {
    ...state,
    unsavedWork: {
      ...state.unsavedWork,
      widgets: state.unsavedWork.widgets.slice(0, 2)
    },
    temporaryCalculations: {
      ...state.temporaryCalculations,
      formulas: state.temporaryCalculations.formulas.slice(0, 1),
      scratchpadNotes: state.temporaryCalculations.scratchpadNotes.slice(0, 100)
    },
    partiallyCompletedActions: {
      ...state.partiallyCompletedActions,
      stagedBatchOps: state.partiallyCompletedActions.stagedBatchOps.slice(0, 1)
    },
    automations: state.automations ? state.automations.slice(0, 2) : []
  };

  const compactUrl = `${base}?session=${sessionParam}#${HASH_PREFIX}${encodePortableState(compactedState)}`;
  if (compactUrl.length <= 2200) {
    return { url: compactUrl, isCompact: true };
  }

  return { url: `${base}?session=${sessionParam}`, isCompact: true };
}

export function extractPortableStateFromLocation(): {
  state: OperationalState | null;
  sessionId: string | null;
} {
  if (typeof window === 'undefined') return { state: null, sessionId: null };
  const params = new URLSearchParams(window.location.search);
  const sessionId = params.get('session');

  const rawHash = window.location.hash.replace(/^#/, '');
  if (!rawHash.startsWith(HASH_PREFIX)) {
    return { state: null, sessionId };
  }

  const token = rawHash.slice(HASH_PREFIX.length);
  return {
    state: decodePortableState(token),
    sessionId
  };
}

export function clearPortableHashFromUrl(): void {
  if (typeof window === 'undefined' || !window.history?.replaceState) return;
  const cleanUrl = `${window.location.pathname}${window.location.search}`;
  window.history.replaceState(null, '', cleanUrl);
}
