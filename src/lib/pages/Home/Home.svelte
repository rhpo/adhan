<script lang="ts">
  import { cubicOut } from "svelte/easing";
  import { fade } from "svelte/transition";

  import Card from "#lib/components/Card.svelte";
  import Screen from "#lib/components/Screen.svelte";
  import Timer from "#lib/components/Timer.svelte";
  import { getPrayers } from "../../data/prayers";

  let {
    index = 0,
    date = new Date(),
  }: {
    index?: number;
    date?: Date;
  } = $props();

  let prayerList = $derived(getPrayers(date));
  let activePrayer = $derived(index > 0 ? prayerList[index - 1] : null);
</script>

<Screen animation={fade} fullWidth={activePrayer === null}>
  <Card>
    <div class="stage" class:full-width={activePrayer === null}>
      {#key index}
        <div class="slide" transition:fade={{ duration: 450, easing: cubicOut }}>
          {#if activePrayer === null}
            <div class="summary" dir="rtl">
              <h2 class="title">مواقيت الصلاة</h2>

              <div class="rows">
                {#each prayerList as prayer (prayer.id)}
                  <div class="row">
                    <div class="name-col">
                      <span class="name">{prayer.name}</span>
                    </div>

                    <div class="time-col">
                      <Timer time={prayer.time} size="md" />
                      {#if prayer.extra}
                        <div class="extra">
                          <span>{prayer.extra.label}</span>
                          <Timer time={prayer.extra.time} size="sm" />
                        </div>
                      {/if}
                    </div>
                  </div>
                {/each}
              </div>
            </div>
          {:else}
            <div class="prayer-detail" dir="rtl">
              <h1 class="prayer-name">{activePrayer.name}</h1>
              <div class="prayer-time">
                <Timer time={activePrayer.time} size="lg" />
              </div>
              <div class="iqama">
                <span>الإقامة</span>
                <span class="iqama-time" dir="ltr">
                  {#each activePrayer.iqama.split(":") as part, i}
                    {#if i > 0}<span class="colon" aria-hidden="true">:</span>{/if}
                    <span>{part}</span>
                  {/each}
                </span>
              </div>

              {#if activePrayer.extra}
                <div class="sunrise-box">
                  <span>{activePrayer.extra.label}</span>
                  <Timer time={activePrayer.extra.time} size="sm" />
                </div>
              {/if}
            </div>
          {/if}
        </div>
      {/key}
    </div>
  </Card>
</Screen>

<style>
  .stage {
    display: grid;
    justify-items: center;
    align-items: center;
  }

  .stage.full-width {
    width: 100%;
  }

  .slide {
    grid-area: 1 / 1;
  }

  .stage.full-width .slide {
    width: 100%;
  }

  .summary {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.85rem;
  }

  .title {
    text-align: center;
    font-size: 2.5rem;
  }

  .rows {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
  }

  @supports not (gap: 1px) {
    .rows > :global(* + *) {
      margin-top: 0.6rem;
    }
  }

  .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1.5rem;
    padding: 0.6rem 1rem;
    border-radius: 0.4rem;
    background: rgba(0, 0, 0, 0.22);
  }

  .name-col,
  .time-col {
    display: flex;
    flex-direction: column;
  }

  .time-col {
    align-items: flex-end;
    gap: 0.35rem;
  }

  .name {
    font-size: 2.5rem;
    font-weight: 700;
    line-height: 1.15;
  }

  .extra {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 1.35rem;
    opacity: 0.92;
  }

  .prayer-detail {
    width: 420px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.65rem;
    padding: 1rem 1.5rem;
  }

  .prayer-name {
    font-size: 3.5rem;
    line-height: 1.15;
  }

  .prayer-time {
    margin-top: 0.25rem;
  }

  .iqama {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    margin-top: 0.25rem;
    font-size: 1.5rem;
    opacity: 0.92;
  }

  .iqama-time {
    display: inline-flex;
    align-items: center;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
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

  .sunrise-box {
    margin-top: 0.5rem;
    padding: 0.5rem 1rem;
    border-radius: 0.4rem;
    background: rgba(0, 0, 0, 0.25);
    display: flex;
    gap: 0.75rem;
    align-items: center;
    font-size: 1.35rem;
  }
</style>
