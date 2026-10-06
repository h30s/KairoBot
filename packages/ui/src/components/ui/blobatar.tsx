"use client";

import type { Avatar } from "@kairobot/ui/components/avatar";
import { generateBotttsDataUri } from "@kairobot/ui/lib/blobatar-svg";
import { cn } from "@kairobot/ui/lib/utils";
import * as React from "react";

type BlobatarOptions = {
  animate?: "always" | "hover" | "never" | boolean;
  title?: string;
  palette?: string;
  expression?: string;
  [key: string]: unknown;
};

export type BlobatarProps = React.ComponentProps<typeof Avatar> & {
  name: string;
  src?: string;
  alt?: string;
  blobatar?: BlobatarOptions;
};

export function Blobatar({
  name,
  src,
  alt,
  blobatar,
  className,
}: BlobatarProps) {
  const dataUri = React.useMemo(() => {
    if (src) return src;
    return generateBotttsDataUri(name || "KairoBot", 128);
  }, [name, src]);

  const title = blobatar?.title;
  const label = alt ?? title ?? "";
  const isDecorative = !title && !alt;
  const shouldHover = blobatar?.animate === "hover";

  return (
    <img
      src={dataUri}
      alt={label}
      aria-hidden={isDecorative ? true : undefined}
      title={title}
      draggable={false}
      className={cn(
        "m-0! inline-block size-7 shrink-0 rounded-[10px] bg-raised object-cover p-0! select-none",
        shouldHover &&
          "transition-transform duration-150 group-hover:scale-105 hover:scale-105",
        className,
      )}
    />
  );
}
