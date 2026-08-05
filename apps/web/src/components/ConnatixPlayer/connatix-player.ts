export const CONNATIX_SCRIPT_BASE =
  "https://cd.connatix.com/connatix.player.js";

const SESSION_INIT_BASE = "https://capi.connatix.com/tr/si";

/** The player handle the SDK hands to `render`'s callback once it is ready. */
type ConnatixPlayerApi = Readonly<{ destroy: () => void }>;

type ConnatixRenderCallback = (
  error: unknown,
  player: ConnatixPlayerApi | undefined,
) => void;

type ConnatixRenderHandle = Readonly<{
  render: (renderId: string, onReady: ConnatixRenderCallback) => void;
}>;

type ConnatixApi = (
  config: Readonly<{ playerId: string; mediaId?: string }>,
) => ConnatixRenderHandle;

// Until the SDK loads, `cmd` is a plain array it drains on arrival; afterwards
// the SDK swaps in a `push` that runs each command immediately.
type ConnatixCommandQueue = Readonly<{ push: (command: () => void) => void }>;

type ConnatixQueue = { cmd: ConnatixCommandQueue };

declare global {
  interface Window {
    cnx?: ConnatixQueue | (ConnatixApi & ConnatixQueue);
  }
}

/**
 * Loads the Connatix player script once per page — ported from the legacy
 * theme's Connatix component (Connatix's official embed snippet). The script
 * is injected into a hidden same-origin iframe ("friendly iframe") so its
 * work stays off the main document, and `window.cnx.cmd` queues render calls
 * until it has loaded. The SDK checks for that `javascript:false` frame and
 * reports the embed as broken without it.
 *
 * The customer/player ids ride on the script URL, where they select the bundle
 * variant. Only the first player on the page can supply them, so a second
 * player of a different orientation reuses the first one's bundle; the render
 * call carries its own `playerId`, which is what picks the actual player.
 */
export const bootstrapConnatixScript = (
  customerId: string,
  playerId: string,
): void => {
  if (window.cnx) {
    return;
  }
  const pendingCommands: (() => void)[] = [];
  window.cnx = { cmd: pendingCommands };

  const frame = document.createElement("iframe");
  frame.style.display = "none";
  // eslint-disable-next-line no-script-url -- Connatix's embed snippet uses a javascript: src so the friendly iframe has a synchronously-available same-origin document
  frame.src = "javascript:false";
  frame.addEventListener("load", () => {
    const frameDocument = frame.contentWindow?.document;
    if (!frameDocument) {
      return;
    }
    const script = frameDocument.createElement("script");
    script.src = `${CONNATIX_SCRIPT_BASE}?cid=${customerId}&pid=${playerId}`;
    script.async = true;
    script.type = "text/javascript";
    frameDocument.body.append(script);
  });
  document.head.append(frame);
};

/**
 * Mirrors the session-init ping in Connatix's embed snippet, which sits in the
 * embed rather than the loader — so it belongs to a player, not to the page.
 */
export const pingConnatixSessionInit = (
  customerId: string,
  playerId: string,
): void => {
  new Image().src = `${SESSION_INIT_BASE}?token=${playerId}&cid=${customerId}`;
};

/**
 * Queues a render of `mediaId` through the player identified by `playerId`
 * into the element with id `renderId` (the placeholder script tag). Safe to
 * call before the SDK has loaded — the command queue holds it until then.
 *
 * Returns the teardown. The SDK hands the player back asynchronously, so a
 * mount that ends first has nothing to destroy yet; the returned function
 * covers both that gap and a player that is already running.
 */
export const renderConnatixPlayer = (
  config: Readonly<{ playerId: string; mediaId: string; renderId: string }>,
): (() => void) => {
  const queue = window.cnx;
  if (!queue) {
    return () => {};
  }

  let isTornDown = false;
  let player: ConnatixPlayerApi | undefined;

  queue.cmd.push(() => {
    const { cnx } = window;
    if (isTornDown || typeof cnx !== "function") {
      return;
    }
    cnx({ playerId: config.playerId, mediaId: config.mediaId }).render(
      config.renderId,
      (error, readyPlayer) => {
        player = readyPlayer;
        if (isTornDown) {
          player?.destroy();
        }
      },
    );
  });

  return () => {
    isTornDown = true;
    player?.destroy();
  };
};
