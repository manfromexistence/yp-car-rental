'use client';

import { useAppStore } from './useAppStore';
import { useCmsStore } from './cms-store';
import { useOps } from './operations';
import { isApplyingRemote, onOutgoingAction, setApplyingRemote } from './action-bus';
import { DEFAULT_CMS_DATA } from '@/lib/cms-defaults';
import { SEED_SETTINGS } from '@/lib/mock-data';

type ServerUser = {
  id: string;
  role: 'admin' | 'staff' | 'customer';
  name: string;
  email: string;
} | null;

type WorkspaceSnapshot = {
  revision: number;
  user: ServerUser;
  state: Record<string, any>;
};

let started = false;
let currentRevision = -1;
let currentUser: ServerUser = null;
let pending = 0;
let queue: Promise<unknown> = Promise.resolve();
let cmsTimer: ReturnType<typeof setTimeout> | null = null;
let pendingCms: { data: unknown; publishedAt: string | null } | null = null;

function applySnapshot(snapshot: Partial<WorkspaceSnapshot>, force = false) {
  if (!snapshot || typeof snapshot !== 'object') return;
  if (
    currentRevision >= 0 &&
    'user' in snapshot &&
    (snapshot.user?.id !== currentUser?.id || snapshot.user?.role !== currentUser?.role)
  ) {
    location.reload();
    return;
  }
  if (typeof snapshot.revision === 'number') {
    if (!force && snapshot.revision < currentRevision) return;
    if (!force && snapshot.revision === currentRevision) return;
    currentRevision = snapshot.revision;
  }
  if ('user' in snapshot) currentUser = (snapshot.user as ServerUser) ?? null;
  const state = (snapshot.state ?? {}) as Record<string, any>;

  setApplyingRemote(true);
  try {
    const fallback = useAppStore.getState();
    const array = (key: string, current: unknown[]) => (Array.isArray(state[key]) ? state[key] : current);

    useAppStore.setState({
      isAuthenticated: !!snapshot.user,
      profile:
        state.profile && typeof state.profile === 'object'
          ? { ...fallback.profile, ...state.profile }
          : fallback.profile,
      favorites: array('favorites', fallback.favorites),
      vehicles: array('vehicles', fallback.vehicles),
      bookings: array('bookings', fallback.bookings),
      inspections: array('inspections', fallback.inspections),
      customers: array('customers', fallback.customers),
      staffMembers: array('staffMembers', fallback.staffMembers),
      chatMessages: array('chatMessages', fallback.chatMessages),
      notifications: array('notifications', fallback.notifications),
      settings: {
        ...SEED_SETTINGS,
        ...(state.settings && typeof state.settings === 'object' ? state.settings : {}),
      },
    });

    useCmsStore.setState({
      data:
        state.data && typeof state.data === 'object'
          ? state.data
          : (useCmsStore.getState().data ?? DEFAULT_CMS_DATA),
      publishedAt: typeof state.publishedAt === 'string' ? state.publishedAt : null,
    });

    useOps.setState({
      rules: array('rules', []),
      coupons: array('coupons', []),
      tasks: array('tasks', []),
      history: array('history', []),
    });
  } finally {
    setApplyingRemote(false);
  }
}

export async function refreshWorkspace(force = false): Promise<boolean> {
  try {
    const response = await fetch('/api/workspace/', {
      method: 'GET',
      credentials: 'same-origin',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return false;
    const data = (await response.json()) as WorkspaceSnapshot;
    if (!force && pending > 0) return false;
    applySnapshot(data, force);
    return true;
  } catch {
    return false;
  }
}

type ActionOptions = { silent?: boolean };

export function queueAction(action: string, payload?: unknown, options: ActionOptions = {}): Promise<any> {
  pending += 1;
  const run = queue.then(async () => {
    try {
      const response = await fetch('/api/workspace/', {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok) {
        applySnapshot(data as WorkspaceSnapshot, true);
        return data;
      }
      if (!options.silent) {
        useAppStore.getState().showToast({
          title: response.status === 401 ? 'Sign in required' : 'Change not saved',
          description:
            (data && typeof data.error === 'string' && data.error) ||
            'The shared workspace rejected this change.',
          variant: 'error',
        });
      }
      await refreshWorkspace(true);
      return null;
    } catch {
      await refreshWorkspace(true);
      if (!options.silent) {
        useAppStore.getState().showToast({
          title: 'Offline',
          description: 'Could not reach the shared workspace database.',
          variant: 'error',
        });
      }
      return null;
    } finally {
      pending = Math.max(0, pending - 1);
    }
  });
  queue = run.catch(() => null);
  return run;
}

function flushCmsSave() {
  if (cmsTimer) {
    clearTimeout(cmsTimer);
    cmsTimer = null;
  }
  if (!pendingCms) return;
  const message = pendingCms;
  pendingCms = null;
  void queueAction('cms.save', {
    data: message.data,
    publishedAt: message.publishedAt,
  });
}

function scheduleCmsSave(data: unknown, publishedAt: string | null, immediate = false) {
  pendingCms = { data, publishedAt };
  if (immediate) {
    flushCmsSave();
    return;
  }
  if (cmsTimer) clearTimeout(cmsTimer);
  cmsTimer = setTimeout(() => flushCmsSave(), 180);
}

export function startSync(): () => void {
  if (started) return () => {};
  started = true;

  const offAction = onOutgoingAction((message) => {
    void queueAction(message.action, message.payload, { silent: message.silent });
  });

  const unsubscribeCms = useCmsStore.subscribe((state, prev) => {
    if (isApplyingRemote()) return;
    if (state.data === prev.data && state.publishedAt === prev.publishedAt) return;
    const role = currentUser?.role;
    if (role === 'admin') {
      scheduleCmsSave(state.data, state.publishedAt, state.publishedAt !== prev.publishedAt);
    } else if (role === 'staff') {
      const prevList = prev.data.fleet.vehicles;
      const nextList = state.data.fleet.vehicles;
      const nextIds = new Set(nextList.map((v) => v.id));
      for (const vehicle of nextList) {
        const old = prevList.find((v) => v.id === vehicle.id);
        if (!old || JSON.stringify(old) !== JSON.stringify(vehicle)) {
          void queueAction('fleet.upsert', { vehicle }, { silent: true });
        }
      }
      for (const old of prevList) {
        if (!nextIds.has(old.id)) {
          void queueAction('fleet.remove', { id: old.id }, { silent: true });
        }
      }
    }
  });

  void refreshWorkspace(true).then(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.workspaceReady = 'true';
    }
  });

  const poll = window.setInterval(() => {
    if (document.visibilityState === 'visible' && pending === 0) {
      void refreshWorkspace(false);
    }
  }, 4000);

  const onFocus = () => {
    if (pending === 0) void refreshWorkspace(false);
  };
  const onVisibility = () => {
    if (document.visibilityState === 'visible' && pending === 0) {
      void refreshWorkspace(false);
    }
  };
  window.addEventListener('focus', onFocus);
  document.addEventListener('visibilitychange', onVisibility);

  return () => {
    started = false;
    offAction();
    unsubscribeCms();
    window.clearInterval(poll);
    window.removeEventListener('focus', onFocus);
    document.removeEventListener('visibilitychange', onVisibility);
    if (cmsTimer) {
      clearTimeout(cmsTimer);
      cmsTimer = null;
    }
  };
}

export function getSyncUser() {
  return currentUser;
}
