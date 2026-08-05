"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { readSearchQueryParam } from "@/components/ContentListing/search-query-param";

// Hiding the tree runs effect cleanups, and react-instantsearch's deferred
// widget cleanup (a zero-delay timer) fires within a few milliseconds of
// that; any hide past this threshold means the widgets are gone. StrictMode's
// dev-only replay re-runs effects in well under it.
const WIDGETS_REMOVED_AFTER_HIDDEN_MS = 100;

// One InstantSearch mount: `epoch` keys the tree so bumping it rebuilds the
// widgets, and `initialQuery` seeds the search from the ?q= URL param.
export type SearchSession = Readonly<{ epoch: number; initialQuery: string }>;

/**
 * The lifecycle guard for an InstantSearch mount. Returns `null` until the
 * mount is safe, then a session whose `epoch` should key `<InstantSearch>`
 * and whose `initialQuery` should seed its `initialUiState`.
 *
 * It exists to work around two react-instantsearch hazards:
 *
 * 1. InstantSearch must mount one macrotask after its parent commits: when a
 *    nearby component suspends during the initial commit (e.g. FollowButtons
 *    on the streamed follow state), React's render replay can detach
 *    InstantSearch's store subscription from its first search, leaving the
 *    list stuck on empty results. Escaping that commit window sidesteps the
 *    race for every consumer.
 *
 * 2. Back/forward navigation restores the tree from a hidden <Activity>:
 *    while hidden, react-instantsearch removes every widget (its scheduled
 *    cleanup timer fires) and on re-show it never adds them back, freezing
 *    the UI on whatever it last rendered. The restore path bumps the epoch
 *    in a layout effect — synchronously, before paint — so the dead widgets
 *    are never shown or interacted with; deferring this to a passive effect
 *    (even by a macrotask) paints one frame of the frozen tree first, which
 *    is both a visible flash and a race for anything that reads the DOM
 *    before the bump lands.
 */
export const useSearchSession = (): SearchSession | null => {
  const [session, setSession] = useState<SearchSession | null>(null);
  const hiddenAtRef = useRef<number | null>(null);

  useLayoutEffect(() => {
    const hiddenFor =
      hiddenAtRef.current == null
        ? null
        : performance.now() - hiddenAtRef.current;
    hiddenAtRef.current = null;
    if (hiddenFor != null && hiddenFor > WIDGETS_REMOVED_AFTER_HIDDEN_MS) {
      // eslint-disable-next-line @eslint-react/set-state-in-effect -- must land before paint so the dead widgets are never shown; deferring (even to a passive effect) reintroduces the flash this layout effect exists to prevent
      setSession((current) =>
        current == null
          ? current
          : { epoch: current.epoch + 1, initialQuery: readSearchQueryParam() },
      );
    }
    return () => {
      hiddenAtRef.current = performance.now();
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSession(
        (current) =>
          current ?? { epoch: 0, initialQuery: readSearchQueryParam() },
      );
    }, 0);
    return () => {
      clearTimeout(timer);
    };
  }, []);

  return session;
};
