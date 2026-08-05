"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import { Button } from "@/components/Button/Button";
import type {
  ButtonSize,
  ButtonVariant,
} from "@/components/Button/button-variants";
import { SpinnerIcon } from "@/components/icons/spinner";

type DownloadButtonProps = Readonly<{
  href: string;
  label: string;
  errorMessage: string;
  fileName?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  className?: string;
}>;

type DownloadStatus = "idle" | "downloading" | "error";

const getFileNameFromUrl = (url: string) => {
  const { pathname } = new URL(url, window.location.origin);
  const segment = pathname.split("/").pop();
  return segment?.includes(".") ? segment : "download";
};

const downloadBlob = (blob: Blob, fileName: string) => {
  const blobUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = blobUrl;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(blobUrl);
};

export const DownloadButton = ({
  href,
  label,
  errorMessage,
  fileName,
  variant = "secondary",
  size = "md",
  icon,
  className,
}: DownloadButtonProps) => {
  const [status, setStatus] = useState<DownloadStatus>("idle");

  const handleClick = async () => {
    setStatus("downloading");
    try {
      const response = await fetch(href);
      if (!response.ok) {
        throw new Error("Download failed");
      }
      downloadBlob(await response.blob(), fileName ?? getFileNameFromUrl(href));
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        leftIcon={status === "downloading" ? <SpinnerIcon /> : icon}
        disabled={status === "downloading"}
        aria-busy={status === "downloading"}
        onClick={() => {
          void handleClick();
        }}
      >
        {label}
      </Button>
      {status === "error" && (
        <p className="text-sm" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
};
