<script lang="ts">
  import { onMount } from "svelte";
  import { cubicOut } from "svelte/easing";
  import { fade } from "svelte/transition";

  let {
    animation = fade,
    fullWidth = false,
    children,
  } = $props();

  let contentEl: HTMLDivElement | undefined = $state();
  let fitScale = $state(1);

  function updateScale() {
    if (!contentEl) return;
    const height = contentEl.offsetHeight;
    if (height === 0) return;

    const scaleY = (window.innerHeight * 0.94) / height;

    if (fullWidth) {
      const minWidth = 420;
      const maxScaleX = (window.innerWidth * 0.8) / minWidth;
      fitScale = Math.min(scaleY, maxScaleX);
      return;
    }

    const width = contentEl.offsetWidth;
    if (width === 0) return;
    const scaleX = (window.innerWidth * 0.94) / width;
    fitScale = Math.min(scaleX, scaleY);
  }

  $effect(() => {
    fullWidth;
    updateScale();
  });

  onMount(() => {
    updateScale();

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && contentEl) {
      observer = new ResizeObserver(updateScale);
      observer.observe(contentEl);
    }

    const settleTimer = window.setTimeout(updateScale, 100);
    window.addEventListener("resize", updateScale);
    return () => {
      observer?.disconnect();
      window.clearTimeout(settleTimer);
      window.removeEventListener("resize", updateScale);
    };
  });
</script>

<main transition:animation={{ duration: 550, easing: cubicOut }}>
  <div class="scaler" style:transform={`scale(${fitScale})`}>
    <div
      class="content"
      style:width={fullWidth ? `${80 / fitScale}vw` : undefined}
      bind:this={contentEl}
    >
      {@render children?.()}
    </div>
  </div>
</main>

<style>
  main {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    left: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    pointer-events: none;
  }

  .scaler {
    transform-origin: center center;
    pointer-events: auto;
  }

  .content {
    display: inline-block;
  }
</style>
