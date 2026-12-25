"use client";

import { useState } from "react";

interface UserAvatarProps {
  name: string;
  imageUrl?: string | null;
  /** Sizing classes, e.g. "size-9 text-sm". */
  className?: string;
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

/**
 * Decorative avatar: the name is always shown next to it, so the image has an
 * empty alt and the initials fallback is hidden from assistive tech. The
 * image is a plain <img> because Clerk serves it from its own CDN — no
 * next/image remote pattern needed.
 */
export function UserAvatar({
  name,
  imageUrl,
  className = "size-9 text-sm",
}: UserAvatarProps) {
  // Remember which URL failed so a newly synced URL gets a fresh attempt.
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(imageUrl) && failedUrl !== imageUrl;

  if (showImage && imageUrl) {
    return (
      <img
        src={imageUrl}
        alt=""
        onError={() => setFailedUrl(imageUrl)}
        className={`shrink-0 rounded-full bg-muted object-cover ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground ${className}`}
    >
      {initialsFor(name)}
    </span>
  );
}
