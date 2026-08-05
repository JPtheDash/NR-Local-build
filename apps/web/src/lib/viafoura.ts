// Viafoura only serves registered domains, so its widgets and entry script
// cannot load on localhost. Vitest also runs with NODE_ENV=development,
// hence the second check. A function (not a module const) so tests can stub
// the environment per render.
export const isViafouraEnabled = (): boolean =>
  process.env.NODE_ENV !== "development" || process.env.VITEST === "true";

export type ViafouraUser = {
  user_privilege?: string;
};

type ViafouraPrepublishResult =
  false | { channel: string; event: string; args: unknown[] };

type ViafouraApi = {
  session: {
    login: { openIdConnect: (idToken: string) => void };
    logout: () => Promise<void>;
  };
  context: {
    get: (type: "user") => Promise<ViafouraUser>;
    reset: () => void;
  };
  $prepublish: (
    middleware: (
      channel: string,
      event: string,
      ...args: unknown[]
    ) => ViafouraPrepublishResult,
  ) => void;
};

type ViafouraPriorityRequest = { highPriority: true };

type ViafouraQueueEntry = (() => void) | ViafouraPriorityRequest;

declare global {
  interface Window {
    vfQ?: ViafouraQueueEntry[];
    vf?: ViafouraApi & { __nrAuthMiddlewareRegistered?: boolean };
  }
}

const pushToViafouraQueue = (entry: ViafouraQueueEntry) => {
  window.vfQ = window.vfQ ?? [];
  window.vfQ.push(entry);
};

export const whenViafouraReady = (callback: () => void) => {
  pushToViafouraQueue(callback);
};

/**
 * A count widget only loads its bundle once it is in view AND the visitor has
 * moved the mouse, scrolled, or typed, so a page showing only counts stalls on
 * a skeleton. The entry script polls for this marker and loads straight away.
 */
export const requestViafouraPriorityLoad = () => {
  pushToViafouraQueue({ highPriority: true });
};

/**
 * The entry script discovers widgets in a single DOM scan when it loads, so a
 * widget mounted after that scan is never rendered without a rescan.
 * https://documentation.viafoura.com/docs/single-page-app-setup
 */
export const rescanViafouraWidgets = () => {
  whenViafouraReady(() => {
    window.vf?.context.reset();
  });
};

const VIAFOURA_LOGOUT_TIMEOUT_MS = 1500;

const endViafouraSession = () =>
  new Promise<void>((resolve) => {
    whenViafouraReady(() => {
      const { vf } = window;
      if (vf == null) {
        resolve();
        return;
      }
      void vf.session
        .logout()
        .then(() => resolve())
        .catch(() => resolve());
    });
  });

const afterDelay = (milliseconds: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, milliseconds);
  });

/**
 * Best-effort Viafoura sign-out. Resolves once Viafoura confirms the logout
 * or once the timeout elapses, and never rejects — the entry script may be
 * blocked, disabled, or still loading, and none of that should hold up a
 * Clerk sign-out waiting on it.
 */
export const logOutOfViafoura = (
  timeoutMs: number = VIAFOURA_LOGOUT_TIMEOUT_MS,
): Promise<void> => Promise.race([endViafouraSession(), afterDelay(timeoutMs)]);
