import type { Lane } from "./lanes";

/**
 * The seam a future consent provider fills. Until one is wired in, the default
 * gate allows every lane; the dispatcher consults it before firing each lane.
 *
 * A provider would map its categories to lanes (e.g. analytics → rudderstack/gtm,
 * personalization → recombee/algolia) and return a gate that consults them.
 */
export type ConsentGate = (lane: Lane) => boolean;

export const ALLOW_ALL_GATE: ConsentGate = () => true;
