<script lang="ts">
  import { cubicOut } from "svelte/easing";
  import { fly } from "svelte/transition";
  import { getAlerts } from "../stores/alerts.svelte";

  let alerts = $derived(getAlerts());
</script>

{#if alerts.length > 0}
  <div class="alerts" dir="rtl" aria-live="polite">
    {#each alerts as alert (alert.id)}
      <div
        class="alert alert-{alert.kind}"
        transition:fly={{ y: -16, duration: 250, easing: cubicOut }}
      >
        <span class="dot" aria-hidden="true"></span>
        <span class="message">{alert.message}</span>
      </div>
    {/each}
  </div>
{/if}

<style>
  .alerts {
    position: fixed;
    top: 1rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1000;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.5rem;
    width: 92vw;
    max-width: 620px;
    pointer-events: none;
  }

  .alert {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    padding: 0.7rem 1.2rem;
    border-radius: 0.5rem;
    background: rgba(15, 18, 24, 0.88);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #f8fafc;
    font-size: 1.1rem;
    font-weight: 600;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  }

  .dot {
    width: 0.65rem;
    height: 0.65rem;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .alert-info {
    border-color: rgba(96, 165, 250, 0.6);
  }
  .alert-info .dot {
    background: #60a5fa;
  }

  .alert-success {
    border-color: rgba(74, 222, 128, 0.6);
  }
  .alert-success .dot {
    background: #4ade80;
  }

  .alert-warning {
    border-color: rgba(250, 204, 21, 0.65);
  }
  .alert-warning .dot {
    background: #facc15;
  }

  .alert-error {
    border-color: rgba(248, 113, 113, 0.75);
  }
  .alert-error .dot {
    background: #f87171;
  }
</style>
