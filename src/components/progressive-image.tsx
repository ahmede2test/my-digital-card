"use client";

import Image from "next/image";
import { useState, type SyntheticEvent } from "react";

interface ProgressiveImageProps {
  src: string;
  alt: string;
  frameClassName: string;
  imageClassName: string;
  priority?: boolean;
  sizes?: string;
  onError?: (event: SyntheticEvent<HTMLImageElement>) => void;
}

/** Keeps the final image layout stable and fades it in over a restrained skeleton. */
export function ProgressiveImage({
  src,
  alt,
  frameClassName,
  imageClassName,
  priority = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
  onError,
}: ProgressiveImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const hostname = src.startsWith("/") ? "" : (() => {
    try {
      return new URL(src).hostname;
    } catch {
      return "";
    }
  })();
  const canOptimize = !hostname || hostname === "avatars.githubusercontent.com" || hostname.endsWith(".blob.vercel-storage.com");

  return (
    <span className={`relative isolate block overflow-hidden ${frameClassName}`} aria-busy={!loaded}>
      {!loaded && (!failed || Boolean(onError)) && (
        <span aria-hidden="true" className="absolute inset-0 overflow-hidden bg-gradient-to-br from-[#e9e5e9] via-[#f6f3f5] to-[#e7e2e7]">
          <span className="absolute inset-0 animate-pulse bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        </span>
      )}
      <Image
        fill
        src={src}
        alt={alt}
        sizes={sizes}
        priority={priority}
        loading={priority ? "eager" : "lazy"}
        unoptimized={!canOptimize}
        onLoad={() => setLoaded(true)}
        onError={(event) => {
          setFailed(true);
          onError?.(event);
        }}
        className={`transition-[opacity,filter,transform] duration-500 ease-out ${loaded ? "opacity-100 blur-0" : "scale-[1.015] opacity-0 blur-sm"} ${imageClassName}`}
      />
    </span>
  );
}
