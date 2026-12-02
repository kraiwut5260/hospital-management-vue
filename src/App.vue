<script setup lang="ts">
import { onMounted } from "vue";
import { useHospitalStore } from "./stores/hospital";

const store = useHospitalStore();
onMounted(() => store.load());
</script>

<template>
  <router-view />
</template>
