<script lang="ts">
  let {
    time,
    size = "md",
  }: {
    time: string;
    size?: "sm" | "md" | "lg";
  } = $props();

  let parts = $derived(time.split(":"));
  let hours = $derived(parts[0] ?? "--");
  let minutes = $derived(parts[1] ?? "--");
</script>

<div class="timer timer-{size}" aria-label={time}>
  <span class="digits">{hours}</span>
  <span class="colon" aria-hidden="true">:</span>
  <span class="digits">{minutes}</span>
</div>

<style>
  .timer {
    display: inline-flex;
    direction: ltr;
    align-items: center;
    justify-content: center;
    background: #050505;
    color: rgb(255, 62, 62);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 0.4rem;
    font-family: ui-monospace, "Cascadia Mono", "Consolas", monospace;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.06em;
    line-height: 1;
    box-shadow: inset 0 1px 4px rgba(0, 0, 0, 0.8);
  }

  .timer-sm {
    font-size: 1.25rem;
    padding: 0.3rem 0.6rem;
  }

  .timer-md {
    font-size: 2.35rem;
    padding: 0.45rem 0.85rem;
  }

  .timer-lg {
    font-size: 4.25rem;
    padding: 0.85rem 1.5rem;
    border-radius: 0.6rem;
  }

  .colon {
    margin: 0 0.08em;
    animation: flicker 1s steps(1) infinite;
  }

  @keyframes flicker {
    0% {
      opacity: 1;
    }
    50% {
      opacity: 0;
    }
  }
</style>
