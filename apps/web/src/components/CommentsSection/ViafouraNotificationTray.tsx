// Viafoura's Conversations "follow" and notification-bell buttons are inert unless
// the tray is mounted. The trigger is declared alongside it because Viafoura
// auto-adds whichever of the pair is missing, and its auto-added trigger is a
// floating bell appended to document.body; declaring our own keeps it here, in a
// wrapper that hides it.
// https://documentation.viafoura.com/docs/onsite-notification-tray
export const ViafouraNotificationTray = () => (
  <>
    <div
      // eslint-disable-next-line better-tailwindcss/no-unknown-classes -- "viafoura" is the required Viafoura entry-script hook class, not a Tailwind class
      className="viafoura"
    >
      <vf-tray data-testid="viafoura-tray" />
    </div>
    <div
      // eslint-disable-next-line better-tailwindcss/no-unknown-classes -- "viafoura" is the required Viafoura entry-script hook class, not a Tailwind class
      className="viafoura hidden"
    >
      <vf-tray-trigger data-testid="viafoura-tray-trigger" />
    </div>
  </>
);
