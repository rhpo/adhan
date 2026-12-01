<script lang="ts">
  import { onMount } from "svelte";

  import Alerts from "#lib/components/Alerts.svelte";
  import { createScenarioCycler } from "../cycle";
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
    currentDate = resolveCurrentDate(true);
  }

  function resetSlideTimer() {
    if (slideTimer) clearInterval(slideTimer);
    slideTimer = setInterval(cycle, SLIDE_INTERVAL_MS);
  }

  function cycle() {
    step = cycler.cycle();
  }

  function prev() {
    step = cycler.prev();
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

  onMount(() => {
    recalculate();
    resetSlideTimer();

    const recalcTimer = setInterval(recalculate, RECALC_INTERVAL_MS);
    const cleanupOffline = initOfflineSupport(recalculate);

    return () => {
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
    font-size: clamp(1rem, 2vh, 1.5rem);
    font-weight: 600;
    white-space: nowrap;
    pointer-events: none;
  }
</style>
