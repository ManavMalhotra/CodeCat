// Shared formatting, date-key, CSV export, and initials utilities for CodeCat dashboards.

const CURRENCY_META = {
  INR: { symbol: "₹", locale: "en-IN", code: "INR" },
  USD: { symbol: "$", locale: "en-US", code: "USD" },
};

export function getCurrencyMeta(currency = "INR") {
  const key = String(currency || "INR").toUpperCase();
  return CURRENCY_META[key] || CURRENCY_META.INR;
}

export function formatCurrency(amount, currency = "INR", options = {}) {
  const meta = getCurrencyMeta(currency);
  const value = Number(amount);
  const safe = Number.isFinite(value) ? value : 0;
  const { decimals } = options;
  const hasFraction = Math.abs(safe % 1) > 0.001;
  const fractionDigits = decimals !== undefined ? decimals : hasFraction ? 2 : 0;

  try {
    return new Intl.NumberFormat(meta.locale, {
      style: "currency",
      currency: meta.code,
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    }).format(safe);
  } catch {
    return `${meta.symbol}${safe.toFixed(fractionDigits)}`;
  }
}

export function parseTimestamp(value) {
  if (!value && value !== 0) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value === "number") {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const asNum = Number(value);
  if (Number.isFinite(asNum) && /^\d{10,13}$/.test(String(value).trim())) {
    const d = new Date(asNum);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function toDateKey(input = new Date()) {
  const d = parseTimestamp(input);
  if (!d) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatDate(value, opts = { weekday: "short", day: "numeric", month: "short" }) {
  const d = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T12:00:00`)
    : parseTimestamp(value);
  if (!d) return "TBD";
  return d.toLocaleDateString("en-GB", opts);
}

export function formatTime(value) {
  const d = parseTimestamp(value);
  if (!d) return "TBD";
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function formatHour(hour) {
  const h = Number(hour);
  if (!Number.isFinite(h)) return "";
  const mod = h % 12 || 12;
  return `${mod}:00 ${h < 12 || h === 24 ? "AM" : "PM"}`;
}

export function formatTimeRange(start, end) {
  const s = parseTimestamp(start);
  if (!s) return "Time TBD";
  const e = parseTimestamp(end);
  if (!e) return formatTime(s);
  return `${formatTime(s)} – ${formatTime(e)}`;
}

export function formatDateTime(value) {
  const d = parseTimestamp(value);
  if (!d) return "TBD";
  return `${formatDate(d)} · ${formatTime(d)}`;
}

export function getGreeting(date = new Date()) {
  const h = date.getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function getInitials(name, fallback = "CC") {
  if (!name || typeof name !== "string") return fallback;
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  return parts.slice(0, 2).map((p) => p[0].toUpperCase()).join("");
}

export function safeHttpUrl(raw) {
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol === "http:" || u.protocol === "https:") return u.toString();
    return null;
  } catch {
    return null;
  }
}

export function safeAvatarSrc(raw) {
  if (!raw || typeof raw !== "string") return null;
  const s = raw.trim();
  if (!s) return null;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^\/images\/avatars\/[a-z0-9_-]+\.svg$/i.test(s)) return s;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(s) && s.length <= 120000) {
    return s;
  }
  return null;
}

export function toDatetimeLocalValue(input) {
  const d = parseTimestamp(input);
  if (!d) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function safeCsvCell(value) {
  const str = String(value ?? "");
  const neutralized = /^[\s]*[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replaceAll('"', '""')}"`;
}

export function downloadCsv(filename, headers, rows) {
  const csv = [headers, ...rows]
    .map((line) => line.map(safeCsvCell).join(","))
    .join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
