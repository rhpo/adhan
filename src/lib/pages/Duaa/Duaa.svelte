<script lang="ts">
  import { cubicOut } from "svelte/easing";
  import { fade } from "svelte/transition";

  import Card from "#lib/components/Card.svelte";
  import Screen from "#lib/components/Screen.svelte";
  import { duaas } from "../../data/duaas";

  let {
    index = $bindable(0),
  }: {
    index?: number;
  } = $props();

  let duaa = $derived(duaas[index % duaas.length]);
</script>

<Screen>
  <Card>
    <div class="stage">
      {#key index}
        <div class="slide" transition:fade={{ duration: 450, easing: cubicOut }}>
          <div class="duaa" dir="rtl">
            {#if duaa.label}
              <h2 class="label">{duaa.label}</h2>
            {/if}

            <h1 class="value" class:multiline={duaa.value.includes("\n")}>
              {duaa.value}
            </h1>
          </div>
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

  .slide {
    grid-area: 1 / 1;
  }

  .duaa {
    width: 720px;
    text-align: center;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 0.75rem 1rem;
    white-space: pre-line;
  }

  .label {
    font-size: 1.75rem;
    opacity: 0.88;
  }

  .value {
    font-size: 2.5rem;
    line-height: 1.65;
  }

  .value.multiline {
    text-align: start;
    font-size: 2rem;
    line-height: 1.55;
  }
</style>
