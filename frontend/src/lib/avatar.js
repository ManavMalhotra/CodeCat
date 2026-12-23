// Role-matched DiceBear v9 avatar helpers tuned to CodeCat's warm palette.

const DICEBEAR_BASE = "https://api.dicebear.com/9.x";

export const AVATAR_SWATCHES = [
  { id: "fff0e5", label: "Peach", hex: "#FFF0E5" },
  { id: "eef2ff", label: "Indigo", hex: "#EEF2FF" },
  { id: "f3efea", label: "Stone", hex: "#F3EFEA" },
  { id: "eaf4ec", label: "Sage", hex: "#EAF4EC" },
  { id: "fef3c7", label: "Amber", hex: "#FEF3C7" },
  { id: "fde9d7", label: "Apricot", hex: "#FDE9D7" },
];

export const ROLE_AVATAR_STYLES = {
  student: [
    { id: "micah", label: "Studio" },
    { id: "lorelei", label: "Illustrated" },
    { id: "adventurer", label: "Playful" },
  ],
  teacher: [
    { id: "personas", label: "Classic" },
    { id: "notionists", label: "Editorial" },
    { id: "open-peeps", label: "Sketch" },
  ],
  admin: [
    { id: "notionists", label: "Editorial" },
    { id: "personas", label: "Classic" },
  ],
};

const ROLE_DEFAULTS = {
  student: { style: "micah", bg: "eef2ff" },
  teacher: { style: "personas", bg: "fff0e5" },
  admin: { style: "notionists", bg: "f3efea" },
};

export function getRoleAvatarStyles(role) {
  const key = String(role || "student").toLowerCase();
  return ROLE_AVATAR_STYLES[key] || ROLE_AVATAR_STYLES.student;
}

export function getRoleAvatarDefault(role) {
  const key = String(role || "student").toLowerCase();
  return ROLE_DEFAULTS[key] || ROLE_DEFAULTS.student;
}

export function buildDiceBearUrl({ style = "micah", seed = "CodeCat", bg = "fff0e5" } = {}) {
  const cleanSeed = String(seed || "CodeCat").trim() || "CodeCat";
  const cleanBg = String(bg || "fff0e5").replace(/^#/, "").toLowerCase();
  return `${DICEBEAR_BASE}/${encodeURIComponent(style)}/svg?seed=${encodeURIComponent(cleanSeed)}&backgroundColor=${cleanBg}`;
}

export function getDefaultRoleAvatar(role, seed = "CodeCat") {
  const { style, bg } = getRoleAvatarDefault(role);
  return buildDiceBearUrl({ style, seed, bg });
}

export function parseDiceBearUrl(url) {
  if (!url || typeof url !== "string") return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.hostname !== "api.dicebear.com") return null;
    const match = parsed.pathname.match(/^\/9\.x\/([^/]+)\/svg$/);
    if (!match) return null;
    return {
      style: decodeURIComponent(match[1]),
      seed: parsed.searchParams.get("seed") || "CodeCat",
      bg: (parsed.searchParams.get("backgroundColor") || "fff0e5").split(",")[0].toLowerCase(),
    };
  } catch {
    return null;
  }
}

export function randomAvatarSeed() {
  const words = ["atlas", "breeze", "comet", "drift", "ember", "flora", "grove", "halo", "indigo", "juniper", "kite", "lumen", "mosaic", "nova", "orbit", "pixel", "quartz", "ripple", "sol", "tempo", "vivid", "zenith"];
  const buf = new Uint32Array(2);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(buf);
  } else {
    buf[0] = Math.floor(Date.now());
    buf[1] = Math.floor(Date.now() * 31);
  }
  const word = words[buf[0] % words.length];
  const num = (buf[1] % 900) + 100;
  return `${word}-${num}`;
}
