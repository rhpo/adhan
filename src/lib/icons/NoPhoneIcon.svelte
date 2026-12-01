<script>
  let { size = 300, red = "#FF0000", ink = "white" } = $props();

  const cols = [322, 362, 402, 442];
  const rows = [380, 428, 477, 525];
</script>

<svg
  width={size}
  height={size * (710 / 800)}
  viewBox="0 0 800 710"
  xmlns="http://www.w3.org/2000/svg"
  role="img"
  aria-label="No phones allowed"
>
  <rect width="800" height="710" fill="transparent" />

  <!-- Phone antenna -->
  <path
    d="M450 163 V106 Q450 100 456 100 H479 Q485 100 485 106 V163 Z"
    fill={ink}
  />

  <!-- Phone body -->
  <rect x="300" y="163" width="193" height="442" rx="4" fill={ink} />

  <!-- Screen -->
  <rect x="318" y="230" width="157" height="63" rx="2" fill="black" />

  <!-- Keypad -->
  {#each rows as y}
    {#each cols as x}
      <rect {x} {y} width="30" height="30" rx="2" fill="black" />
    {/each}
  {/each}

  <!-- Prohibition ring -->
  <circle
    cx="398"
    cy="355"
    r="320"
    fill="none"
    stroke={red}
    stroke-width="62"
  />

  <!-- Diagonal slash -->
  <line x1="185" y1="142" x2="611" y2="568" stroke={red} stroke-width="62" />
</svg>
