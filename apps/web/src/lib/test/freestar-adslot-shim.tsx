type FreestarAdSlotProps = Readonly<{
  slotId?: string;
  classList?: string[];
}>;

const FreestarAdSlot = ({ slotId, classList }: FreestarAdSlotProps) => (
  <div
    id={slotId}
    className={classList?.join(" ")}
    data-testid="freestar-ad-slot"
  />
);

export default FreestarAdSlot;
