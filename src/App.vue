<script setup>
  import {
    defineAsyncComponent,
    hydrateOnVisible,
  } from 'vue';

  const Late = defineAsyncComponent({
    loader: () => import('./components/late.vue'),
    hydrate: hydrateOnVisible(),
  });
</script>

<template>
  <div style="margin-bottom: 100rem;">test</div>
  <Late />
</template>
