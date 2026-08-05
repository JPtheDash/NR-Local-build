export { default as Image } from "next/image";

export const imageLoader = ({
  src,
  width,
}: Readonly<{ src: string; width: number }>): string =>
  `${src}${src.includes("?") ? "&" : "?"}w=${String(width)}`;
