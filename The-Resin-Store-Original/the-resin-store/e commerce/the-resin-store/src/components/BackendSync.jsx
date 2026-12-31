import { useEffect } from 'react';

const SYNC_KEYS = [
  'resin-products',
  'resin-users',
  'resin-orders',
  'resin-custom-orders',
  'resin-notifications',
];

const API_URL = 'http://localhost:8000/api/state';
function readLocalState() {
  const state = {};

  SYNC_KEYS.forEach((key) => {
    try {
      state[key] = JSON.parse(localStorage.getItem(key) || '[]');
    } catch {
      state[key] = [];
    }
  });

  return state;
}

function fingerprint(value) {
  return JSON.stringify(value);
}

async function fetchServerState() {
  const response = await fetch(API_URL);
  if (!response.ok) throw new Error('Backend unavailable');
  return response.json();
}

async function pushState(state) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  });

  if (!response.ok) throw new Error('Could not save data');
  return response.json();
}

function applyServerState(serverState) {
  SYNC_KEYS.forEach((key) => {
    if (Array.isArray(serverState?.[key])) {
      localStorage.setItem(key, JSON.stringify(serverState[key]));
    }
  });
}

function hasAnyData(state) {
  return SYNC_KEYS.some((key) => Array.isArray(state[key]) && state[key].length > 0);
}

export default function BackendSync() {
  useEffect(() => {
    let stopped = false;
    let lastSynced = null;
    let firstSync = true;
    let syncing = false;

    const initialSync = async () => {
      try {
        const localState = readLocalState();
        const serverState = await fetchServerState();

        if (stopped) return;

        const serverHasData = hasAnyData(serverState);
        const localHasData = hasAnyData(localState);

        if (!serverHasData && localHasData) {
          const saved = await pushState(localState);
          lastSynced = fingerprint(saved);
        } else {
          const before = fingerprint(localState);
          const remote = fingerprint(serverState);

          if (remote !== before) {
            applyServerState(serverState);
            lastSynced = remote;
            window.setTimeout(() => window.location.reload(), 150);
            return;
          }

          lastSynced = remote;
        }
      } catch {
        // Backend may not be running. Website continues to work with localStorage.
      } finally {
        firstSync = false;
      }
    };

    const syncLocalChanges = async () => {
      if (syncing || stopped) return;

      const localState = readLocalState();
      const localFingerprint = fingerprint(localState);

      if (localFingerprint === lastSynced) return;

      syncing = true;
      try {
        const saved = await pushState(localState);
        lastSynced = fingerprint(saved);
      } catch {
        // Keep local data if backend is temporarily unavailable.
      } finally {
        syncing = false;
      }
    };

    const checkRemoteChanges = async () => {
      if (syncing || stopped || firstSync) return;

      try {
        const serverState = await fetchServerState();
        const remoteFingerprint = fingerprint(serverState);

        if (remoteFingerprint === lastSynced) return;

        const localState = readLocalState();
        const localFingerprint = fingerprint(localState);

        if (localFingerprint !== lastSynced) {
          await syncLocalChanges();
          return;
        }

        applyServerState(serverState);
        lastSynced = remoteFingerprint;
        window.location.reload();
      } catch {
        // Backend may be offline.
      }
    };

    initialSync();

    const localTimer = window.setInterval(syncLocalChanges, 800);
    const remoteTimer = window.setInterval(checkRemoteChanges, 2500);

    return () => {
      stopped = true;
      window.clearInterval(localTimer);
      window.clearInterval(remoteTimer);
    };
  }, []);

  return null;
}
