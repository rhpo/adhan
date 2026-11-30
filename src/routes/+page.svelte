<script>
    import Home from "#lib/pages/Home.svelte";
    import Tips from "#lib/pages/Tips.svelte";
    import Duaa from "#lib/pages/Duaa.svelte";

    import { onMount } from "svelte";

    let sections = [Home, Tips, Duaa];

    let selectedSection = $state(0);
    let SelectedElement = $derived(sections[selectedSection]);

    onMount(() => {
        let interval = setInterval(() => {
            selectedSection = (selectedSection + 1) % sections.length;
        }, 30 * 1000);
    });
</script>

<main>
    <SelectedElement />
</main>

<style>
    main {
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
    }
</style>
