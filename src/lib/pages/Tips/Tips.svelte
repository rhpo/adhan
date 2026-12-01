<script lang="ts">
  import { cubicOut } from "svelte/easing";
  import { fade } from "svelte/transition";

  import Card from "#lib/components/Card.svelte";
  import Screen from "#lib/components/Screen.svelte";
  import { tips } from "../../data/tips";

  let {
    index = $bindable(0),
  }: {
    index?: number;
  } = $props();

  let tip = $derived(tips[index % tips.length]);
</script>

<Screen>
  <Card>
    <div class="stage">
      {#key index}
        <div
          class="slide"
          transition:fade={{ duration: 450, easing: cubicOut }}
        >
          <div class="tip" dir="rtl">
            {#if tip.icon}
              {@const Icon = tip.icon}
              <div class="icon">
                <Icon />
              </div>
            {/if}

            {#if tip.image}
              <img class="tip-image" src={tip.image} alt={tip.title} />
            {/if}

            <h1>{tip.title}</h1>

            {#if tip.subtitle}
              <p class="subtitle">{tip.subtitle}</p>
            {/if}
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

  .tip {
    width: 560px;
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1rem;
    padding: 0.75rem 1rem;
  }

  .tip h1 {
    font-size: 2.35rem;
    line-height: 1.35;
  }

  .subtitle {
    font-size: 1.45rem;
    opacity: 0.92;
  }

  .icon {
    margin-top: 0.5rem;
  }

  .tip-image {
    margin-top: 0.5rem;
    max-width: 420px;
    max-height: 360px;
    object-fit: contain;
    border-radius: 0.5rem;
  }
</style>
