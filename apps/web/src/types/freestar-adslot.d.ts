declare module "@freestar/pubfig-adslot-react-component" {
  import type * as React from "react";

  export interface FreestarAdSlotProps {
    publisher: string;
    placementName: string;
    slotId?: string;
    targeting?: Record<string, string | number | boolean>;
    channel?: string;
    classList?: string[];
    adRefresh?: number;
  }

  const FreestarAdSlot: React.ComponentType<FreestarAdSlotProps>;
  export default FreestarAdSlot;
}
