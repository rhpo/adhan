import { pushAlert } from "./lib/stores/alerts.svelte";

export function handleError({
  error,
  message,
}: {
  error: unknown;
  message: string;
}) {
  const detail =
    error instanceof Error ? error.message : message || "خطأ غير متوقع";
  pushAlert("error", `خطأ في التطبيق: ${detail}`);
  return { message: detail };
}
