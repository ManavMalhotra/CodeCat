"use client";

import React from "react";

const ProgressBar = ({ progress = 0, label, color = "brand", height = "h-2" }) => {
  const clamped = Math.max(0, Math.min(100, Number(progress) || 0));
  const fillClass =
    color === "success" || clamped >= 100
      ? "bg-[#15803D]"
      : color === "ink"
        ? "bg-[#1F1B18]"
        : "bg-[#C2410C]";

  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label || "Progress"}
      className={`w-full bg-[#EFE9E0] rounded-full overflow-hidden ${height}`}
    >
      <div
        className={`${fillClass} h-full rounded-full transition-all duration-300 ease-out`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};

export default ProgressBar;
