<script setup lang="ts">
/**
 * Logo PILPOIL (repris de la landing) : lettres en `currentColor`, roues et
 * hayon en orange du logo. Décoratif : le nom accessible est porté par le lien.
 */
</script>

<template>
  <svg class="logo" viewBox="0 0 995.62 466.37" aria-hidden="true" focusable="false">
    <path d="M0,1.03v372.11h63.35v-202.28h104.5V1.03H0ZM104.5,106.47h-41.15v-41.04h41.15V106.47Z" />
    <rect x="104.5" y="204" width="63.35" height="169.14" />
    <polygon
      points="272.35 309.79 272.35 6.86 209 6.86 209 309.79 209 373.14 272.35 373.14 376.86 373.14 376.86 309.79 272.35 309.79"
    />
    <polygon
      points="541.65 104.76 368.13 104.76 368.13 64.38 537.43 64.38 537.43 1.03 313.33 1.03 313.33 12.05 313.33 64.38 313.33 104.76 313.33 168.1 313.33 271.18 368.13 271.18 368.13 168.1 541.65 168.1 541.65 104.76"
    />
    <rect x="478.3" y="1.03" width="63.35" height="167.07" />
    <rect x="571.74" y="1.03" width="63.35" height="372.1" />
    <path d="M409.25,204v169.14h128.48v-169.14H409.25ZM494.87,309.14h-41.15v-41.15h41.15V309.14Z" />
    <path d="M732.76,309.79q-.15-154.9-.31-309.79h-63.35v373.14h238.65v-63.35H732.76Z" />
    <rect class="logo__roue" x="104.5" y="403.02" width="63.35" height="63.35" />
    <rect class="logo__roue" x="571.74" y="398.86" width="63.35" height="63.35" />
    <rect class="logo__roue" x="763.4" y="195.64" width="232.23" height="84.57" />
    <rect class="logo__roue" x="936.51" y="280.2" width="59.11" height="92.93" />
    <rect x="313.33" y="44.99" width="61.9" height="227.8" />
    <rect x="209" y="1.03" width="63.35" height="52.11" />
  </svg>
</template>

<style scoped>
.logo {
  display: block;
  width: auto;
  height: 28px;
  aspect-ratio: 995.62 / 466.37;
  fill: currentcolor;
}

.logo__roue {
  fill: var(--principal);
}
</style>
