export const AGE_BANDS = [
  "Ages 6–8",
  "Ages 9–11",
  "Ages 12–14",
  "Ages 15–16",
];

export const FOCUS_TRACKS = [
  "Block Tinkering",
  "Python & Logic",
  "AI Mental Models",
  "Not sure yet",
];

export const CLASS_FORMATS = [
  "1-on-1 Private",
  "Max 5 Group",
  "Undecided",
];

export const TIME_WINDOWS = [
  "Weekday evenings",
  "Weekend mornings",
  "Weekend afternoons",
  "Flexible",
];

export const CONTACT_CHANNELS = ["Email", "WhatsApp"];

const TRACK_ALIASES = {
  blocks: "Block Tinkering",
  "block-tinkering": "Block Tinkering",
  "programming-fundamentals": "Block Tinkering",
  scratch: "Block Tinkering",
  python: "Python & Logic",
  "python-games": "Python & Logic",
  "python-logic": "Python & Logic",
  "web-development": "Python & Logic",
  "web-dev": "Python & Logic",
  web: "Python & Logic",
  java: "Python & Logic",
  "java-programming": "Python & Logic",
  "react-frontend": "Python & Logic",
  "data-structures-algorithms": "Python & Logic",
  ai: "AI Mental Models",
  ml: "AI Mental Models",
  "machine-learning": "AI Mental Models",
  "ai-mental-models": "AI Mental Models",
  math: "Not sure yet",
  mathematics: "Not sure yet",
  science: "Not sure yet",
  english: "Not sure yet",
  "not-sure": "Not sure yet",
};

export function resolveInitialTrack(raw) {
  if (typeof raw !== "string") return "Python & Logic";
  const key = raw.trim().toLowerCase();
  if (TRACK_ALIASES[key]) return TRACK_ALIASES[key];
  const exact = FOCUS_TRACKS.find((t) => t.toLowerCase() === key);
  return exact || "Python & Logic";
}

export function isValidContact(raw, channel = "Email") {
  const value = typeof raw === "string" ? raw.trim() : "";
  if (value.length < 5 || value.length > 160) return false;
  if (channel === "WhatsApp") {
    const digits = value.replace(/\D/g, "");
    return /^[\d\s()+\-]{7,24}$/.test(value) && digits.length >= 7 && digits.length <= 15;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}
