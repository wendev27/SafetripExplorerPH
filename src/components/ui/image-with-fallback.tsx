"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const fallbackImage = "/as.jpg";

export function ImageWithFallback({
  src,
  alt,
  className,
  fallback = fallbackImage,
}: {
  src?: string | null;
  alt: string;
  className?: string;
  fallback?: string;
}) {
  const [imageSrc, setImageSrc] = useState(src || fallback);

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={imageSrc}
      alt={alt}
      className={cn("bg-surface-muted object-cover", className)}
      onError={() => {
        if (imageSrc !== fallback) setImageSrc(fallback);
      }}
    />
  );
}
