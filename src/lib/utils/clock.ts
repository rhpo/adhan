import { pushAlert } from "../stores/alerts.svelte";

const LAST_KNOWN_TIME_KEY = "adhan:last-known-timestamp";

let clockOffsetMs = 0;
let conflictAlerted = false;

function readSavedTimestamp(): number | null {
  if (typeof localStorage === "undefined") return null;
  try {
    const raw = localStorage.getItem(LAST_KNOWN_TIME_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function writeSavedTimestamp(timestampMs: number): boolean {
  if (typeof localStorage === "undefined") return false;
  try {
    localStorage.setItem(LAST_KNOWN_TIME_KEY, String(Math.floor(timestampMs)));
    return true;
  } catch {
    return false;
  }
}

/**
 * Resolves the safest current Date: if the device clock is behind the last
 * persisted timestamp (e.g. after a power outage), keeps ticking from the
 * saved timestamp and emits a conflict warning.
 */
export function resolveCurrentDate(emitAlerts = true): Date {
  const systemMs = Date.now();
  const savedMs = readSavedTimestamp();
  const candidateMs = systemMs + clockOffsetMs;

  if (savedMs !== null && candidateMs < savedMs) {
    clockOffsetMs = savedMs - systemMs;
    if (emitAlerts && !conflictAlerted) {
      conflictAlerted = true;
      pushAlert(
        "warning",
        "تعارض في تاريخ الجهاز: تم اعتماد آخر تاريخ محفوظ",
      );
    }
    return new Date(savedMs);
  }

  writeSavedTimestamp(candidateMs);
  return new Date(candidateMs);
}

/**
 * Syncs the effective clock using the HTTP Date header when online.
 */
export function syncClockFromServer(dateHeader: string | null): boolean {
  if (!dateHeader) return false;
  const serverMs = Date.parse(dateHeader);
  if (!Number.isFinite(serverMs) || serverMs <= 0) return false;

  const currentMs = Date.now() + clockOffsetMs;
  const driftMs = Math.abs(serverMs - currentMs);

  if (driftMs > 60_000 || conflictAlerted) {
    clockOffsetMs = serverMs - Date.now();
    conflictAlerted = false;
    writeSavedTimestamp(serverMs);
    pushAlert("success", "تم تحديث التاريخ والوقت تلقائياً من الإنترنت");
    return true;
  }

  writeSavedTimestamp(serverMs);
  return false;
}

export function formatArabicDate(date: Date): string {
  return date.toLocaleDateString("ar-DZ", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
