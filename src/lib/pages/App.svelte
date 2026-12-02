<script lang="ts">
  import { onMount } from "svelte";

  import Alerts from "#lib/components/Alerts.svelte";
  import { createScenarioCycler } from "../cycle";
  import { pushAlert } from "../stores/alerts.svelte";
  import { formatArabicDate, resolveCurrentDate } from "../utils/clock";
  import { initOfflineSupport } from "../utils/offline";

  import Duaa from "./Duaa/Duaa.svelte";
  import Home from "./Home/Home.svelte";
  import Tips from "./Tips/Tips.svelte";

  const SLIDE_INTERVAL_MS = 8 * 1000;
  const RECALC_INTERVAL_MS = 60 * 1000;

  const cycler = createScenarioCycler(2, 2);

  let step = $state(cycler.current());
  let currentDate = $state(resolveCurrentDate(false));
  let formattedDate = $derived(formatArabicDate(currentDate));
  let slideTimer: ReturnType<typeof setInterval> | undefined;

  function recalculate() {
    try {
      currentDate = resolveCurrentDate(true);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      pushAlert("error", `خطأ في تحديث المواقيت: ${detail}`);
    }
  }

  function resetSlideTimer() {
    if (slideTimer) clearInterval(slideTimer);
    slideTimer = setInterval(cycle, SLIDE_INTERVAL_MS);
  }

  function cycle() {
    try {
      step = cycler.cycle();
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      pushAlert("error", `خطأ في تبديل الشاشة: ${detail}`);
    }
  }

  function prev() {
    try {
      step = cycler.prev();
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      pushAlert("error", `خطأ في الرجوع للشاشة: ${detail}`);
    }
  }

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      cycle();
      resetSlideTimer();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      prev();
      resetSlideTimer();
    }
  }

  function checkBrowserSupport() {
    const missing: string[] = [];
    try {
      if (typeof localStorage === "undefined") missing.push("التخزين المحلي");
    } catch {
      missing.push("التخزين المحلي");
    }
    if (typeof ResizeObserver === "undefined")
      missing.push("تحجيم الشاشة التلقائي");
    if (typeof caches === "undefined") missing.push("ذاكرة التخزين المؤقت");
    if (!navigator.storage?.persist) missing.push("التخزين الدائم");

    if (missing.length > 0) {
      pushAlert(
        "warning",
        `ميزات غير مدعومة في المتصفح: ${missing.join("، ")}`,
      );
    }
  }

  onMount(() => {
    (window as Window & { __adhanAppReady?: boolean }).__adhanAppReady = true;

    const handleWindowError = (event: ErrorEvent | Event) => {
      const target = event.target;
      if (target && target !== window && target instanceof HTMLElement) {
        const src =
          (target as HTMLImageElement).src ||
          (target as HTMLLinkElement).href ||
          target.tagName;
        pushAlert("error", `فشل تحميل مورد: ${src}`);
        return;
      }

      const detail =
        event instanceof ErrorEvent && event.message
          ? event.message
          : "خطأ غير متوقع";
      pushAlert("error", `خطأ غير متوقع: ${detail}`);
    };

    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason =
        event.reason instanceof Error
          ? event.reason.message
          : String(event.reason ?? "خطأ غير متوقع");
      pushAlert("error", `خطأ غير متوقع: ${reason}`);
    };

    window.addEventListener("error", handleWindowError, true);
    window.addEventListener("unhandledrejection", handleUnhandledRejection);

    checkBrowserSupport();
    recalculate();
    resetSlideTimer();

    const recalcTimer = setInterval(recalculate, RECALC_INTERVAL_MS);
    const cleanupOffline = initOfflineSupport(recalculate);

    return () => {
      window.removeEventListener("error", handleWindowError, true);
      window.removeEventListener(
        "unhandledrejection",
        handleUnhandledRejection,
      );
      if (slideTimer) clearInterval(slideTimer);
      clearInterval(recalcTimer);
      cleanupOffline();
    };
  });
</script>

<svelte:window onkeydown={handleKeydown} />

<Alerts />

<main>
  <div class="overlay">
    {#if step.section === "home"}
      <Home index={step.index} date={currentDate} />
    {:else if step.section === "duaa"}
      <Duaa index={step.index} />
    {:else}
      <Tips index={step.index} />
    {/if}

    <footer class="date-footer" dir="rtl">
      {formattedDate}
    </footer>
  </div>
</main>

<style>
  main {
    width: 100%;
    height: 100%;

    margin: 0;
    padding: 0;

    color: white;

    background-image: url(/background.png);
    background-size: cover;
    background-position: center center;
  }

  .overlay {
    position: relative;
    width: 100%;
    height: 100%;

    display: flex;
    justify-content: center;
    align-items: center;

    background-color: rgba(0, 0, 0, 0.5);
  }

  .date-footer {
    position: fixed;
    bottom: 0.75rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 20;
    padding: 0.35rem 1.1rem;
    border-radius: 0.45rem;
    background: rgba(15, 18, 24, 0.65);
    border: 1px solid rgba(255, 255, 255, 0.14);
    font-size: 1.25rem;
    font-size: clamp(1rem, 2vh, 1.5rem);
    font-weight: 600;
    white-space: nowrap;
    pointer-events: none;
  }
</style>
