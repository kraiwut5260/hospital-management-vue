<script setup lang="ts">
defineProps<{
  title: string;
  value: string | number;
  hint?: string;
  tone?: "default" | "warn" | "ok";
}>();
</script>

<template>
  <div
    class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    :class="tone === 'warn' ? 'border-amber-200' : tone === 'ok' ? 'border-emerald-200' : ''"
  >
    <div class="text-xs font-medium uppercase tracking-wide text-slate-500">{{ title }}</div>
    <div class="mt-2 text-2xl font-semibold text-his-900">{{ value }}</div>
    <div v-if="hint" class="mt-1 text-xs text-slate-500">{{ hint }}</div>
  </div>
</template>
