<template>
  <div class="h-screen w-screen overflow-hidden" style="background-image: url('/images/download.jpg'); background-size: cover; background-position: center; background-repeat: no-repeat;">
    <NuxtRouteAnnouncer />
    <InventorySystem />
  </div>
</template>

<script setup>
import InventorySystem from '~/components/inventory-system.vue'
</script>
