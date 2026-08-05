import { PlayIcon } from "@/components/icons/play";

export const MediaCardPlayButton = () => (
  <span className="pointer-events-none relative z-20 flex size-11.5 items-center justify-center overflow-hidden rounded-full border border-(--brand-color-neutral-4) lg:size-12">
    <span
      aria-hidden="true"
      className="absolute -inset-px bg-(--brand-color-primary-alpha-11-40) opacity-80"
    />
    <PlayIcon className="relative text-white lg:size-5" />
  </span>
);

MediaCardPlayButton.displayName = "MediaCardPlayButton";
