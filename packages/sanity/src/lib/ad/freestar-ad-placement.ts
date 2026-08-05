import type { AdVariant } from "./ad-variant";

export const FREESTAR_PUBLISHER = "nationalreview-com";

// Ad-ops provisioned one generic Freestar placement per size variant
// (`new_<variant>`) to replace the previous one-off, location-specific
// placement ids — do not change this naming without confirming with
// Freestar/GAM, since it is the live ad unit id.
export const getFreestarPlacementName = (variant: AdVariant): string =>
  `${FREESTAR_PUBLISHER}_new_${variant}`;
