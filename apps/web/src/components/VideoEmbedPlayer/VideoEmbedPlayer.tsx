"use client";

import ReactPlayer from "react-player";

import { cn } from "@/lib/cn";

type VideoEmbedPlayerProps = Readonly<{
  src: string;
  title: string;
  aspectClassName?: string;
  figureClassName?: string;
}>;

export const VideoEmbedPlayer = ({
  src,
  title,
  aspectClassName = "aspect-video",
  figureClassName,
}: VideoEmbedPlayerProps) => (
  <figure className={cn("my-8", figureClassName)}>
    <figcaption className="sr-only">{title}</figcaption>
    <div className={aspectClassName}>
      <ReactPlayer src={src} controls width="100%" height="100%" />
    </div>
  </figure>
);
