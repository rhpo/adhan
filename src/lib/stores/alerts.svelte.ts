export type AlertKind = "info" | "success" | "warning" | "error";

export interface AlertItem {
  id: number;
  kind: AlertKind;
  message: string;
}

const ALERT_DURATION_MS = 5000;

let nextId = 1;
let items = $state<AlertItem[]>([]);

export function getAlerts(): AlertItem[] {
  return items;
}

export function pushAlert(kind: AlertKind, message: string): void {
  const id = nextId++;
  items = [...items, { id, kind, message }];

  if (typeof window !== "undefined") {
    window.setTimeout(() => {
      dismissAlert(id);
    }, ALERT_DURATION_MS);
  }
}

export function dismissAlert(id: number): void {
  items = items.filter((item) => item.id !== id);
}
