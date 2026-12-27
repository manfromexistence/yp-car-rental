export type OutgoingAction = {
  action: string;
  payload?: unknown;
  silent?: boolean;
};

type Listener = (message: OutgoingAction) => void;

const listeners = new Set<Listener>();
let applyingRemote = false;

export function emitAction(message: OutgoingAction) {
  if (typeof window === 'undefined') return;
  if (applyingRemote) return;
  for (const listener of listeners) {
    try {
      listener(message);
    } catch {
      /* sync listener failures never break UI actions */
    }
  }
}

export function onOutgoingAction(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setApplyingRemote(value: boolean) {
  applyingRemote = value;
}

export function isApplyingRemote() {
  return applyingRemote;
}
