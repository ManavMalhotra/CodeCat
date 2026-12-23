"use client";

import React, { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import { getInitials, safeAvatarSrc } from "@/lib/format";
import { getDefaultRoleAvatar } from "@/lib/avatar";

// ─── LOADING SKELETON ─────────────────────────────────────────
export const Skeleton = ({ className = "" }) => (
  <div className={`shimmer rounded-xl ${className}`} aria-hidden="true" />
);

export const CardSkeleton = ({ lines = 3, className = "" }) => (
  <div className={`surface-card p-5 space-y-3 ${className}`} aria-busy="true">
    <Skeleton className="h-3.5 w-1/3" />
    {lines >= 2 && <Skeleton className="h-6 w-1/2" />}
    {lines >= 3 && <Skeleton className="h-3 w-3/4" />}
  </div>
);

// ─── AVATAR ───────────────────────────────────────────────────
const AVATAR_TONES = [
  "bg-[#FFF0E5] text-[#9A3412] border-[#F9CEA8]",
  "bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]",
  "bg-[#EAF4EC] text-[#166534] border-[#BBF7D0]",
  "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  "bg-[#F3EFEA] text-[#524B45] border-[#DDD3C7]",
];

export const Avatar = ({ name, src, role, seed, size = "md", tone = 0, className = "" }) => {
  const [imgStage, setImgStage] = useState(0); // 0 = custom src, 1 = DiceBear role default, 2 = initials

  useEffect(() => {
    setImgStage(0);
  }, [src, role, seed, name]);

  const sizes = {
    xs: "w-7 h-7 text-[11px]",
    sm: "w-8 h-8 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-12 h-12 text-base",
    xl: "w-16 h-16 text-xl",
    "2xl": "w-24 h-24 text-2xl",
  };
  const idx = Math.abs(
    typeof tone === "number"
      ? tone
      : String(name || "").split("").reduce((s, c) => s + c.charCodeAt(0), 0)
  ) % AVATAR_TONES.length;

  const customSrc = safeAvatarSrc(src);
  const roleKey = String(role || "").toLowerCase();
  const roleDefault = roleKey
    ? getDefaultRoleAvatar(roleKey, seed || name || roleKey)
    : null;

  const activeSrc =
    imgStage === 0
      ? customSrc || roleDefault
      : imgStage === 1 && customSrc && roleDefault
        ? roleDefault
        : null;

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full border font-semibold shrink-0 select-none overflow-hidden ${sizes[size] || sizes.md} ${activeSrc ? "bg-[#FAF7F2] border-[#E6DFD5]" : AVATAR_TONES[idx]} ${className}`}
      aria-hidden={!activeSrc}
    >
      {activeSrc ? (
        <img
          src={activeSrc}
          alt={name ? `${name}` : `${roleKey || "User"} avatar`}
          loading="lazy"
          onError={() => setImgStage((s) => s + 1)}
          className="w-full h-full object-cover"
        />
      ) : (
        getInitials(name, "?")
      )}
    </span>
  );
};

// ─── EMPTY STATE ──────────────────────────────────────────────
export const EmptyState = ({ icon, title, description, action, children }) => (
  <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
    {icon && (
      <div className="w-12 h-12 rounded-2xl bg-[#FAF7F2] border border-[#E6DFD5] text-[#665E57] flex items-center justify-center mb-4">
        {React.isValidElement(icon)
          ? React.cloneElement(icon, {
              className: icon.props.className || "w-5 h-5",
              "aria-hidden": true,
            })
          : icon}
      </div>
    )}
    <h3 className="text-base font-semibold text-[#1F1B18] mb-1">{title}</h3>
    {description && (
      <p className="text-[#665E57] text-sm max-w-sm leading-relaxed">{description}</p>
    )}
    {(action || children) && <div className="mt-5">{action || children}</div>}
  </div>
);

// ─── BADGE ────────────────────────────────────────────────────
const BADGE_VARIANTS = {
  default: "bg-[#F3EFEA] text-[#524B45] border-[#E6DFD5]",
  neutral: "bg-[#F3EFEA] text-[#524B45] border-[#E6DFD5]",
  brand: "bg-[#FFF0E5] text-[#9A3412] border-[#F9CEA8]",
  primary: "bg-[#FFF0E5] text-[#9A3412] border-[#F9CEA8]",
  secondary: "bg-[#F3EFEA] text-[#524B45] border-[#E6DFD5]",
  info: "bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]",
  success: "bg-[#EAF4EC] text-[#166534] border-[#BBF7D0]",
  warning: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  warn: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  danger: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
  student: "bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]",
  teacher: "bg-[#FFF0E5] text-[#9A3412] border-[#F9CEA8]",
  admin: "bg-[#1F1B18] text-white border-[#1F1B18]",
  scheduled: "bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]",
  completed: "bg-[#EAF4EC] text-[#166534] border-[#BBF7D0]",
  cancelled: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
  absent: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  excused: "bg-[#F3EFEA] text-[#524B45] border-[#E6DFD5]",
  submitted: "bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]",
  reviewed: "bg-[#EAF4EC] text-[#166534] border-[#BBF7D0]",
  graded: "bg-[#EAF4EC] text-[#166534] border-[#BBF7D0]",
  pending: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  approved: "bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]",
  paid: "bg-[#EAF4EC] text-[#166534] border-[#BBF7D0]",
  open: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  resolved: "bg-[#EAF4EC] text-[#166534] border-[#BBF7D0]",
  available: "bg-[#EAF4EC] text-[#166534] border-[#BBF7D0]",
  booked: "bg-[#EEF2FF] text-[#3730A3] border-[#C7D2FE]",
  active: "bg-[#EAF4EC] text-[#166534] border-[#BBF7D0]",
  blocked: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
};

export const Badge = ({ children, text, variant, color, className = "" }) => {
  const colorMap = { yellow: "warning", green: "success", red: "danger", blue: "info" };
  const label = children ?? text ?? "";
  const resolvedVariant =
    variant || colorMap[color] || String(label).toLowerCase().trim() || "default";
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-semibold capitalize whitespace-nowrap ${BADGE_VARIANTS[resolvedVariant] || BADGE_VARIANTS.default} ${className}`}
    >
      {label}
    </span>
  );
};

// ─── MODAL ────────────────────────────────────────────────────
export const Modal = ({ isOpen, onClose, title, subtitle, maxWidth = "max-w-lg", children }) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div
        className="absolute inset-0 bg-[#1F1B18]/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative bg-white border border-[#E6DFD5] rounded-2xl w-full ${maxWidth} shadow-soft-lg max-h-[88vh] flex flex-col overflow-hidden`}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#EFE9E0] shrink-0">
          <div className="min-w-0">
            <h2 id={titleId} className="text-lg font-semibold text-[#1F1B18] tracking-[-0.015em]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm text-[#665E57] mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-lg text-[#665E57] hover:text-[#1F1B18] hover:bg-[#F3EFEA] inline-flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

// ─── SECTION CARD ─────────────────────────────────────────────
export const SectionCard = ({ title, description, action, children, className = "", padded = true }) => (
  <section className={`surface-card overflow-hidden ${className}`}>
    {(title || action) && (
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#EFE9E0]">
        <div className="min-w-0">
          {title && (
            <h2 className="text-[15px] font-semibold text-[#1F1B18] tracking-[-0.01em]">
              {title}
            </h2>
          )}
          {description && (
            <p className="text-xs text-[#665E57] mt-0.5">{description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    )}
    <div className={padded ? "p-5" : ""}>{children}</div>
  </section>
);

// ─── STAT CARD ────────────────────────────────────────────────
const STAT_ICON_TONES = {
  brand: "bg-[#FFF0E5] text-[#C2410C]",
  emerald: "bg-[#EAF4EC] text-[#166534]",
  amber: "bg-[#FEF3C7] text-[#B45309]",
  indigo: "bg-[#EEF2FF] text-[#3730A3]",
  violet: "bg-[#EEF2FF] text-[#3730A3]",
  orange: "bg-[#FFF0E5] text-[#C2410C]",
  neutral: "bg-[#F3EFEA] text-[#524B45]",
  danger: "bg-[#FEF2F2] text-[#B91C1C]",
};

export const StatCard = ({
  label,
  value,
  icon,
  color = "brand",
  change,
  trend,
  helper,
  onClick,
}) => {
  const note = change ?? trend ?? helper;
  const Wrapper = onClick ? "button" : "div";
  return (
    <Wrapper
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`surface-card p-4 sm:p-5 flex flex-col gap-3 text-left w-full transition-colors ${
        onClick ? "hover:border-[#C9BFB0] cursor-pointer" : ""
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-[#665E57] leading-snug">{label}</span>
        {icon && (
          <span
            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${STAT_ICON_TONES[color] || STAT_ICON_TONES.brand}`}
          >
            {React.isValidElement(icon)
              ? React.cloneElement(icon, {
                  className: "w-4 h-4",
                  "aria-hidden": true,
                })
              : icon}
          </span>
        )}
      </div>
      <div>
        <div className="text-2xl font-semibold text-[#1F1B18] tracking-[-0.025em] tabular-nums leading-tight">
          {value}
        </div>
        {note && <div className="text-xs text-[#665E57] mt-1">{note}</div>}
      </div>
    </Wrapper>
  );
};

// ─── FILTER TABS ──────────────────────────────────────────────
export const FilterTabs = ({ tabs, active, onChange, className = "" }) => (
  <div
    role="tablist"
    className={`inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E6DFD5] flex-wrap ${className}`}
  >
    {tabs.map((tab) => {
      const id = typeof tab === "string" ? tab : tab.id;
      const label = typeof tab === "string" ? tab : tab.label;
      const count = typeof tab === "object" ? tab.count : undefined;
      const selected = active === id;
      return (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={selected}
          onClick={() => onChange(id)}
          className={`px-3.5 py-1.5 rounded-lg text-sm font-medium capitalize transition-colors inline-flex items-center gap-1.5 whitespace-nowrap ${
            selected
              ? "bg-[#1F1B18] text-white"
              : "text-[#524B45] hover:bg-[#FAF7F2] hover:text-[#1F1B18]"
          }`}
        >
          <span>{label}</span>
          {count !== undefined && (
            <span
              className={`text-xs px-1.5 py-0.2 rounded-full tabular-nums ${
                selected ? "bg-white/20 text-white" : "bg-[#F3EFEA] text-[#665E57]"
              }`}
            >
              {count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

// ─── SPINNER ─────────────────────────────────────────────────
export const Spinner = ({ size = "md" }) => {
  const sizes = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-9 h-9" };
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`${sizes[size] || sizes.md} border-2 border-[#E6DFD5] border-t-[#C2410C] rounded-full animate-spin`}
    />
  );
};

// ─── TABLE ───────────────────────────────────────────────────
export const Table = ({ columns, data, emptyText = "No matching records", emptyIcon }) => {
  if (!data || data.length === 0) {
    return <EmptyState icon={emptyIcon} title={emptyText} />;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-[#EFE9E0] bg-[#FAF7F2]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`text-left text-[#665E57] font-semibold px-4 py-3 text-xs tracking-wide whitespace-nowrap ${col.className || ""}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F0EBE2]">
          {data.map((row, i) => (
            <tr
              key={row.id ?? i}
              className="hover:bg-[#FAF7F2]/80 transition-colors"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3.5 text-[#1F1B18] align-middle ${col.cellClassName || ""}`}
                >
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
