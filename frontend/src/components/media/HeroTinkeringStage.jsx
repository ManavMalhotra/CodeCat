import React from "react";
import Image from "next/image";

export default function HeroTinkeringStage({ imageSrc = null, alt = "" }) {
  if (imageSrc) {
    return (
      <div className="mx-auto flex w-full max-w-[760px] justify-center">
        <Image
          src={imageSrc}
          alt={alt}
          width={760}
          height={428}
          priority
          sizes="(max-width: 768px) 100vw, 760px"
          className="h-auto max-h-[260px] w-full object-contain sm:max-h-[320px] md:max-h-[360px] saturate-[0.94] contrast-[1.1] sepia-[0.04] brightness-[0.98]"
        />
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto w-full max-w-[760px] rounded-t-[20px] border border-b-0 border-light-text/12 bg-band-paper p-5 sm:p-6 dark:border-white/12"
      aria-label="Preview of CodeCat weekly live class and self-paced course flow"
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
        {[
          {
            step: "Live Session",
            detail: "Scheduled class with a reviewed teacher",
          },
          {
            step: "Video & PDF",
            detail: "Structured modules to review at home",
          },
          {
            step: "Quiz & Work",
            detail: "Assignments with feedback in one dashboard",
          },
        ].map((item) => (
          <div
            key={item.step}
            className="rounded-xl border border-light-text/10 bg-white p-4 dark:border-white/10 dark:bg-surface"
          >
            <p className="font-display text-sm font-bold text-light-text dark:text-surface-text">
              {item.step}
            </p>
            <p className="mt-1 text-xs text-light-text-secondary dark:text-surface-muted leading-snug">
              {item.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
