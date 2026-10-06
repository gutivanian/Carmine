<script lang="ts">
  // Hand-built SVG illustrations painted entirely with the live palette tokens,
  // so every "image" in the preview recolours with the palette.
  type Kind = 'hero' | 'bowl' | 'mug' | 'vase' | 'plate' | 'kiln' | 'work-arch' | 'work-orbit' | 'work-grid' | 'work-wave';
  let { kind, label }: { kind: Kind; label: string } = $props();
</script>

{#if kind === 'hero'}
  <svg viewBox="0 0 520 440" role="img" aria-label={label}>
    <defs>
      <clipPath id="pv-window"><rect x="300" y="40" width="170" height="236" rx="85" /></clipPath>
    </defs>
    <rect width="520" height="440" rx="18" class="f-surface" />
    {#each [0, 1, 2, 3, 4] as row (row)}
      {#each [0, 1, 2, 3, 4, 5] as col (col)}
        <circle cx={52 + col * 20} cy={52 + row * 20} r="2.2" class="f-border-strong" />
      {/each}
    {/each}
    <g clip-path="url(#pv-window)">
      <rect x="300" y="40" width="170" height="236" class="f-raised" />
      <circle cx="388" cy="138" r="44" class="f-a" />
      <path d="M300 210 C 340 196, 380 214, 470 200 V 280 H 300 Z" class="f-s" />
      <path d="M300 236 C 350 226, 410 244, 470 232 V 280 H 300 Z" class="f-ss" />
    </g>
    <path d="M140 152 C 138 112, 122 84, 92 62" fill="none" stroke-width="3" stroke-linecap="round" class="s-s" />
    <path d="M142 152 C 150 116, 170 96, 196 88" fill="none" stroke-width="3" stroke-linecap="round" class="s-s" />
    <ellipse cx="96" cy="74" rx="16" ry="7" transform="rotate(-35 96 74)" class="f-s" />
    <ellipse cx="118" cy="100" rx="14" ry="6" transform="rotate(-60 118 100)" class="f-ss" />
    <ellipse cx="188" cy="90" rx="16" ry="7" transform="rotate(-15 188 90)" class="f-s" />
    <path d="M120 330 C 90 300, 90 232, 118 200 C 128 188, 130 172, 126 152 L 156 152 C 152 172, 154 188, 164 200 C 192 232, 192 300, 162 330 Z" class="f-p" />
    <path d="M100 232 C 118 244, 164 244, 184 232 L 186 246 C 178 260, 170 248, 162 260 C 154 272, 148 254, 140 264 C 132 274, 124 256, 114 262 C 106 266, 100 256, 98 248 Z" class="f-ps" />
    <rect x="120" y="144" width="42" height="10" rx="4" class="f-ps" />
    <path d="M206 290 H 334 C 334 316, 306 330, 270 330 C 234 330, 206 316, 206 290 Z" class="f-s" />
    <ellipse cx="270" cy="290" rx="64" ry="9" class="f-ss" />
    <rect x="356" y="270" width="58" height="60" rx="10" class="f-a" />
    <rect x="356" y="270" width="58" height="14" rx="7" class="f-as" />
    <path d="M414 286 c 20 0, 20 30, 0 30" fill="none" stroke-width="8" class="s-a" />
    <rect x="40" y="330" width="440" height="12" rx="3" class="f-fg" />
    <rect x="70" y="342" width="10" height="56" class="f-fg" />
    <rect x="440" y="342" width="10" height="56" class="f-fg" />
  </svg>
{:else if kind === 'kiln'}
  <svg viewBox="0 0 360 240" role="img" aria-label={label}>
    <rect width="360" height="240" class="f-surface" />
    <circle cx="270" cy="40" r="10" class="f-border-strong" />
    <circle cx="288" cy="22" r="7" class="f-border-strong" />
    <rect x="238" y="44" width="26" height="60" class="f-ss" />
    <path d="M70 240 V 140 A 110 92 0 0 1 290 140 V 240 Z" class="f-s" />
    {#each [150, 180, 210] as y (y)}
      <line x1="70" x2="290" y1={y} y2={y} stroke-width="2" class="s-bg" />
    {/each}
    <path d="M130 240 V 172 A 50 46 0 0 1 230 172 V 240 Z" class="f-fg" />
    <path d="M150 240 C 140 214, 160 204, 156 184 C 172 198, 170 214, 180 222 C 184 206, 196 200, 196 186 C 214 206, 214 226, 208 240 Z" class="f-a" />
    <path d="M166 240 C 162 226, 172 220, 172 208 C 182 218, 186 228, 190 240 Z" class="f-p" />
  </svg>
{:else if kind === 'work-arch'}
  <svg viewBox="0 0 640 420" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
    <rect width="640" height="420" class="f-ss" />
    <path d="M90 420 V 230 A 130 130 0 0 1 350 230 V 420 Z" class="f-p" />
    <path d="M150 420 V 250 A 70 70 0 0 1 290 250 V 420 Z" class="f-bg" />
    <circle cx="470" cy="140" r="64" class="f-a" />
    <rect x="400" y="260" width="160" height="160" class="f-surface" />
    <rect x="430" y="290" width="100" height="16" rx="8" class="f-s" />
    <rect x="430" y="320" width="64" height="16" rx="8" class="f-p" />
  </svg>
{:else if kind === 'work-orbit'}
  <svg viewBox="0 0 420 420" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
    <rect width="420" height="420" class="f-surface" />
    <circle cx="210" cy="210" r="150" fill="none" stroke-width="2" class="s-border-strong" />
    <circle cx="210" cy="210" r="96" fill="none" stroke-width="2" class="s-border-strong" />
    <circle cx="210" cy="210" r="46" class="f-ps" />
    <circle cx="306" cy="210" r="18" class="f-a" />
    <circle cx="104" cy="104" r="24" class="f-s" />
    <circle cx="282" cy="352" r="12" class="f-fg" />
  </svg>
{:else if kind === 'work-grid'}
  <svg viewBox="0 0 420 420" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
    <rect width="420" height="420" class="f-bg" />
    {#each [0, 1, 2, 3] as row (row)}
      {#each [0, 1, 2, 3] as col (col)}
        {@const k = (row * 4 + col) % 7}
        <rect
          x={30 + col * 92}
          y={30 + row * 92}
          width="80"
          height="80"
          rx={k === 2 ? 40 : 6}
          class={k === 0 ? 'f-p' : k === 3 ? 'f-a' : k === 5 ? 'f-ss' : 'f-raised'}
        />
      {/each}
    {/each}
  </svg>
{:else if kind === 'work-wave'}
  <svg viewBox="0 0 640 420" role="img" aria-label={label} preserveAspectRatio="xMidYMid slice">
    <rect width="640" height="420" class="f-p" />
    <path d="M0 250 C 120 190, 220 310, 340 250 S 540 190, 640 240 V 420 H 0 Z" class="f-ss" />
    <path d="M0 320 C 140 270, 240 370, 380 320 S 560 280, 640 320 V 420 H 0 Z" class="f-bg" />
    <circle cx="500" cy="120" r="44" class="f-a" />
  </svg>
{:else}
  <svg viewBox="0 0 240 180" role="img" aria-label={label}>
    <rect width="240" height="180" class="f-raised" />
    <ellipse cx="120" cy="160" rx="74" ry="8" class="f-border" />
    {#if kind === 'bowl'}
      <path d="M48 84 H 192 C 192 132, 160 156, 120 156 C 80 156, 48 132, 48 84 Z" class="f-p" />
      <ellipse cx="120" cy="84" rx="72" ry="15" class="f-ps" />
      <ellipse cx="120" cy="86" rx="60" ry="10" class="f-s" />
    {:else if kind === 'mug'}
      <path d="M152 76 c 30 0, 30 48, 0 48" fill="none" stroke-width="11" class="s-s" />
      <rect x="78" y="50" width="76" height="106" rx="12" class="f-s" />
      <rect x="78" y="50" width="76" height="22" rx="10" class="f-ss" />
      {#each [96, 116, 136] as x (x)}<circle cx={x} cy="110" r="5" class="f-a" />{/each}
    {:else if kind === 'vase'}
      <path d="M106 26 H 134 C 130 50, 134 62, 146 76 C 170 104, 166 140, 146 156 H 94 C 74 140, 70 104, 94 76 C 106 62, 110 50, 106 26 Z" class="f-a" />
      <path d="M80 100 C 100 108, 140 108, 160 100 L 162 116 C 140 124, 100 124, 78 116 Z" class="f-as" />
      <rect x="102" y="20" width="36" height="9" rx="4" class="f-as" />
    {:else if kind === 'plate'}
      <ellipse cx="120" cy="104" rx="92" ry="44" class="f-surface" />
      <ellipse cx="120" cy="100" rx="88" ry="40" class="f-bg" />
      <ellipse cx="120" cy="100" rx="70" ry="31" class="f-p" />
      <ellipse cx="120" cy="100" rx="52" ry="22" class="f-bg" />
      {#each [0, 1, 2, 3, 4, 5, 6, 7] as i (i)}
        <circle cx={120 + 79 * Math.cos((i * Math.PI) / 4)} cy={100 + 35.5 * Math.sin((i * Math.PI) / 4)} r="3.5" class="f-s" />
      {/each}
    {/if}
  </svg>
{/if}

<style>
  svg {
    display: block;
    width: 100%;
    height: auto;
  }
</style>
