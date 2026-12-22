// src/components/ui.jsx
// Reusable UI primitives

import React from "react";

// ─── LOADING SKELETON ─────────────────────────────────────────
export const Skeleton = ({ className = "" }) => (
  <div className={`shimmer rounded-xl ${className}`} />
);

export const CardSkeleton = () => (
  <div className="glass-card p-5 space-y-3 animate-pulse">
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-3 w-2/3" />
    <Skeleton className="h-3 w-1/2" />
  </div>
);

// ─── EMPTY STATE ──────────────────────────────────────────────
export const EmptyState = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="text-5xl mb-4 text-light-text-secondary">{icon}</div>
    <h3 className="text-lg font-semibold text-light-text mb-1">{title}</h3>
    <p className="text-light-text-secondary text-sm mb-6 max-w-xs">{description}</p>
    {action}
  </div>
);

// ─── BADGE ────────────────────────────────────────────────────
export const Badge = ({ children, variant = "default" }) => {
  const variants = {
    default: "bg-light-hover text-light-text-secondary border border-light-border",
    success: "bg-emerald-50 text-emerald-800 border border-emerald-200",
    warning: "bg-amber-50 text-amber-800 border border-amber-200",
    danger: "bg-red-50 text-red-800 border border-red-200",
    info: "bg-brand-50 text-brand-700 border border-brand-200",
    student: "bg-sky-50 text-sky-800 border border-sky-200",
    teacher: "bg-brand-50 text-brand-700 border border-brand-200",
    admin: "bg-red-50 text-red-800 border border-red-200",
  };
  return (
    <span className={`badge-role ${variants[variant] || variants.default}`}>
      {children}
    </span>
  );
};

// ─── MODAL ────────────────────────────────────────────────────
export const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative glass-card p-6 w-full max-w-lg animate-slide-up shadow-soft-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold text-light-text">{title}</h2>
          <button
            onClick={onClose}
            className="text-light-text-secondary hover:text-light-text transition-colors text-lg w-8 h-8 flex items-center justify-center rounded-lg hover:bg-light-hover"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── STAT CARD ────────────────────────────────────────────────
export const StatCard = ({ label, value, icon, color = "brand", change }) => {
  const colors = {
    brand: "text-brand-700",
    emerald: "text-emerald-700",
    amber: "text-amber-700",
    violet: "text-brand-700",
    orange: "text-brand-700",
  };
  return (
    <div className="stat-card animate-slide-up">
      <div className={`text-2xl ${colors[color] || colors.brand}`}>{icon}</div>
      <div className="text-2xl font-bold text-light-text font-display">{value}</div>
      <div className="text-sm text-light-text-secondary">{label}</div>
      {change && (
        <div className="text-xs text-emerald-700 font-medium">{change}</div>
      )}
    </div>
  );
};

// ─── SPINNER ─────────────────────────────────────────────────
export const Spinner = ({ size = "md" }) => {
  const sizes = { sm: "w-4 h-4", md: "w-6 h-6", lg: "w-10 h-10" };
  return (
    <div
      className={`${sizes[size]} border-2 border-light-border border-t-brand-600 rounded-full animate-spin`}
    />
  );
};

// ─── TABLE ───────────────────────────────────────────────────
export const Table = ({ columns, data, emptyText = "No data found" }) => {
  if (!data || data.length === 0) {
    return (
      <div className="text-center py-10 text-light-text-secondary text-sm">{emptyText}</div>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-light-border">
            {columns.map((col) => (
              <th
                key={col.key}
                className="text-left text-light-text-secondary font-medium pb-3 pr-4 text-xs uppercase tracking-wide"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr
              key={i}
              className="border-b border-light-border/70 hover:bg-light-hover/60 transition-colors"
            >
              {columns.map((col) => (
                <td key={col.key} className="py-3 pr-4 text-light-text">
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
