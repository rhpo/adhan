<script lang="ts">
  import type { SvelteHTMLElements } from "svelte/elements";

  let {
    children,
    ...rest
  }: {
    children?: any;
    rest?: SvelteHTMLElements["main"];
  } = $props();
</script>

<main>
  {@render children?.()}
</main>

<style>
  main {
    background: rgba(20, 24, 30, 0.62);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 0.5rem;

    padding: 1rem 2rem;
  }
</style>
