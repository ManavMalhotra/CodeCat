import React from "react";
import Image from "next/image";

export default function OptionalPhotoFrame({
  imageSrc,
  alt,
  aspect = "aspect-[4/3]",
  sizes = "(max-width: 1024px) 100vw, 480px",
  className = "",
}) {
  if (!imageSrc) return null;

  return (
    <div
      className={`relative ${aspect} w-full overflow-hidden rounded-3xl border border-light-border/70 dark:border-surface-border shadow-soft ${className}`}
    >
      <Image
        src={imageSrc}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover"
      />
    </div>
  );
}
