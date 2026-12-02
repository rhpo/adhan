import { getPrayers } from "../data/prayers";
import { pushAlert } from "../stores/alerts.svelte";
import { resolveCurrentDate, syncClockFromServer } from "./clock";

const STORAGE_KEY = "adhan:offline-state";
const UPDATE_CHECK_INTERVAL_MS = 15 * 60 * 1000;

interface OfflineState {
  version: string | null;
  updatedAt: string;
  persisted: boolean;
  prayers: ReturnType<typeof getPrayers>;
}

async function ensurePersistentStorage(): Promise<boolean> {
  if (
    typeof navigator === "undefined" ||
    !navigator.storage ||
    !navigator.storage.persist
  ) {
    return false;
  }

  try {
    const alreadyPersisted = await navigator.storage.persisted();
    if (alreadyPersisted) return true;
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

function readStoredVersion(): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<OfflineState>;
    return typeof parsed.version === "string" ? parsed.version : null;
  } catch {
    return null;
  }
}

export function saveOfflineSnapshot(
  persisted: boolean,
  appVersion: string | null = readStoredVersion(),
  date: Date = resolveCurrentDate(false),
): boolean {
  try {
    const snapshot: OfflineState = {
      version: appVersion,
      updatedAt: date.toISOString(),
      persisted,
      prayers: getPrayers(date),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    return true;
  } catch {
    pushAlert("error", "تعذّر حفظ البيانات للعمل دون إنترنت");
    return false;
  }
}

async function fetchServerVersionAndSync(
  onTimeSync?: () => void,
): Promise<string | null> {
  try {
    const response = await fetch("./_app/version.json", { cache: "no-store" });
    if (!response.ok) return null;

    if (syncClockFromServer(response.headers.get("date"))) {
      if (onTimeSync) onTimeSync();
    }

    const data = (await response.json()) as { version?: string };
    return typeof data.version === "string" ? data.version : null;
  } catch {
    return null;
  }
}

async function checkForUpdate(
  registration: ServiceWorkerRegistration | undefined,
  persisted: boolean,
  onTimeSync?: () => void,
): Promise<void> {
  if (!navigator.onLine) return;

  try {
    const serverVersion = await fetchServerVersionAndSync(onTimeSync);
    const knownVersion = readStoredVersion();

    if (serverVersion && !knownVersion) {
      saveOfflineSnapshot(persisted, serverVersion);
    } else if (serverVersion && knownVersion && serverVersion !== knownVersion) {
      pushAlert("info", "تم العثور على تحديث جديد، جارٍ التحديث...");
      saveOfflineSnapshot(persisted, serverVersion);
      if (registration) await registration.update();
      return;
    }

    if (registration) await registration.update();
  } catch {
    pushAlert("warning", "تعذّر التحقق من وجود تحديث جديد");
  }
}

function registerClassicOrDevServiceWorker(): Promise<ServiceWorkerRegistration> {
  if (import.meta.env.DEV) {
    return navigator.serviceWorker.register("/service-worker.js", {
      type: "module",
    });
  }
  return navigator.serviceWorker.register("./service-worker.js");
}

/**
 * Enables silent persistent storage, offline caching, and automatic version
 * checks/reloads without requiring any user interaction.
 */
export function initOfflineSupport(onTimeSync?: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  let activeRegistration: ServiceWorkerRegistration | undefined;
  let reloading = false;
  let persistedStorage = false;
  const hadController = Boolean(
    navigator.serviceWorker && navigator.serviceWorker.controller,
  );

  void ensurePersistentStorage().then((persisted) => {
    persistedStorage = persisted;
    const saved = saveOfflineSnapshot(persisted);
    if (saved && persisted) {
      pushAlert("success", "تم حفظ التطبيق والبيانات للعمل دون إنترنت");
    } else if (saved && !persisted) {
      pushAlert("warning", "تم الحفظ محلياً لكن التخزين الدائم غير مضمون");
    }
  });

  const handleControllerChange = () => {
    if (!hadController || reloading) return;
    reloading = true;
    window.location.reload();
  };

  const handleOnline = () => {
    pushAlert(
      "info",
      "تمت استعادة الاتصال بالإنترنت، جارٍ مزامنة الوقت والتحديثات...",
    );
    void checkForUpdate(activeRegistration, persistedStorage, onTimeSync);
  };

  const handleOffline = () => {
    pushAlert("warning", "انقطع الاتصال بالإنترنت — التطبيق يعمل دون إنترنت");
  };

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      handleControllerChange,
    );

    registerClassicOrDevServiceWorker()
      .then((registration) => {
        activeRegistration = registration;

        if (registration.waiting) {
          registration.waiting.postMessage({ type: "SKIP_WAITING" });
        }

        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) return;

          installing.addEventListener("statechange", () => {
            if (
              installing.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              pushAlert("info", "تم تثبيت التحديث الجديد، جارٍ إعادة التحميل...");
              installing.postMessage({ type: "SKIP_WAITING" });
            }
          });
        });

        void checkForUpdate(registration, persistedStorage, onTimeSync);
      })
      .catch(() => {
        pushAlert("error", "تعذّر تفعيل وضع العمل دون إنترنت");
      });
  } else {
    pushAlert("error", "المتصفح لا يدعم التخزين دون إنترنت");
  }

  window.addEventListener("online", handleOnline);
  window.addEventListener("offline", handleOffline);
  const timer = window.setInterval(() => {
    void checkForUpdate(activeRegistration, persistedStorage, onTimeSync);
  }, UPDATE_CHECK_INTERVAL_MS);

  return () => {
    window.clearInterval(timer);
    window.removeEventListener("online", handleOnline);
    window.removeEventListener("offline", handleOffline);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        handleControllerChange,
      );
    }
  };
}
