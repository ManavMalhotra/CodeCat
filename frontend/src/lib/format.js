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

export const COMMON_TIMEZONES = [
  { value: "Asia/Kolkata", label: "India (IST · Asia/Kolkata)" },
  { value: "Asia/Dubai", label: "UAE (GST · Asia/Dubai)" },
  { value: "Asia/Singapore", label: "Singapore (SGT · Asia/Singapore)" },
  { value: "Europe/London", label: "UK (GMT/BST · Europe/London)" },
  { value: "Europe/Berlin", label: "Central Europe (CET · Europe/Berlin)" },
  { value: "America/New_York", label: "US Eastern (ET · America/New_York)" },
  { value: "America/Chicago", label: "US Central (CT · America/Chicago)" },
  { value: "America/Denver", label: "US Mountain (MT · America/Denver)" },
  { value: "America/Los_Angeles", label: "US Pacific (PT · America/Los_Angeles)" },
  { value: "Australia/Sydney", label: "Sydney (AET · Australia/Sydney)" },
  { value: "UTC", label: "UTC" },
];

export function getBrowserTimezone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}

export function getTimezoneLabel(timeZone, date = new Date()) {
  const tz = timeZone || getBrowserTimezone();
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "short",
    }).formatToParts(date);
    return parts.find((p) => p.type === "timeZoneName")?.value || tz;
  } catch {
    return tz;
  }
}

export function toDateKey(input = new Date(), timeZone) {
  const d = parseTimestamp(input);
  if (!d) return "";
  if (timeZone) {
    try {
      return new Intl.DateTimeFormat("en-CA", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(d);
    } catch {
      // Fall back to local date parts below.
    }
  }
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatDate(value, opts = { weekday: "short", day: "numeric", month: "short" }, timeZone) {
  const isDateOnly = typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
  const d = isDateOnly ? new Date(`${value}T12:00:00`) : parseTimestamp(value);
  if (!d) return "TBD";
  const effectiveOpts = !isDateOnly && timeZone ? { ...opts, timeZone } : opts;
  try {
    return d.toLocaleDateString("en-GB", effectiveOpts);
  } catch {
    return d.toLocaleDateString("en-GB", opts);
  }
}

export function formatTime(value, timeZone, includeTz = false) {
  const d = parseTimestamp(value);
  if (!d) return "TBD";
  const opts = { hour: "numeric", minute: "2-digit" };
  if (timeZone) opts.timeZone = timeZone;
  if (includeTz) opts.timeZoneName = "short";
  try {
    return d.toLocaleTimeString("en-US", opts);
  } catch {
    return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
}

export function formatHour(hour) {
  const h = Number(hour);
  if (!Number.isFinite(h)) return "";
  const mod = h % 12 || 12;
  return `${mod}:00 ${h < 12 || h === 24 ? "AM" : "PM"}`;
}

export function formatTimeRange(start, end, timeZone, includeTz = false) {
  const s = parseTimestamp(start);
  if (!s) return "Time TBD";
  const e = parseTimestamp(end);
  if (!e) return formatTime(s, timeZone, includeTz);
  const base = `${formatTime(s, timeZone, false)} – ${formatTime(e, timeZone, includeTz)}`;
  return base;
}

export function formatDateTime(value, timeZone, includeTz = false) {
  const d = parseTimestamp(value);
  if (!d) return "TBD";
  return `${formatDate(d, undefined, timeZone)} · ${formatTime(d, timeZone, includeTz)}`;
}

// Filters to scheduled classes that have not already finished (uses endTime, or startTime + 60m).
export function getUpcomingClasses(classes = [], nowMs = Date.now()) {
  const HOUR_MS = 60 * 60 * 1000;
  return classes
    .filter((c) => {
      if (!c || c.status !== "scheduled") return false;
      const start = parseTimestamp(c.startTime);
      if (!start) return true;
      const end = parseTimestamp(c.endTime);
      const finishMs = end ? end.getTime() : start.getTime() + HOUR_MS;
      return finishMs >= nowMs;
    })
    .sort((a, b) => {
      const ta = parseTimestamp(a.startTime)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      const tb = parseTimestamp(b.startTime)?.getTime() ?? Number.MAX_SAFE_INTEGER;
      return ta - tb;
    });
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
