import { cn } from "@/lib/cn";

// Third-party embeds need their own scripts and same-origin access (cookies,
// storage) to render; allow-presentation enables casting. Everything else
// (popups, forms, top-level navigation, downloads) stays blocked.
const EMBED_SANDBOX = "allow-scripts allow-same-origin allow-presentation";

type EmbedFrameProps = Readonly<{
  src: string;
  title: string;
  className?: string;
  figureClassName?: string;
  caption?: string;
  allowFullScreen?: boolean;
  heightPx?: number;
  scrollable?: boolean;
}>;

export const EmbedFrame = ({
  src,
  title,
  className,
  figureClassName,
  caption,
  allowFullScreen,
  heightPx,
  scrollable = true,
}: EmbedFrameProps) => (
  <figure className={cn("my-8", figureClassName)}>
    <iframe
      src={src}
      title={title}
      loading="lazy"
      // eslint-disable-next-line @eslint-react/dom-no-unsafe-iframe-sandbox -- cross-origin third-party embeds need allow-scripts + allow-same-origin to access their own provider origin; without it YouTube/X/Instagram break
      sandbox={EMBED_SANDBOX}
      // eslint-disable-next-line @typescript-eslint/no-deprecated -- CSS cannot reach inside a cross-origin frame, so `scrolling` is the only way to suppress a scrollbar the provider's own embed snippet also suppresses
      scrolling={scrollable ? undefined : "no"}
      allowFullScreen={allowFullScreen}
      style={heightPx ? { height: `${heightPx}px` } : undefined}
      className={cn("w-full border-0", className)}
    />
    {caption && (
      <figcaption className="mt-2 text-sm text-gray-500">{caption}</figcaption>
    )}
  </figure>
);
