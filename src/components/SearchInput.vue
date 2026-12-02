<script setup lang="ts">
defineProps<{ modelValue: string; placeholder?: string }>();
const emit = defineEmits<{ "update:modelValue": [string] }>();
</script>

<template>
  <input
    :value="modelValue"
    :placeholder="placeholder ?? 'ค้นหา...'"
    class="w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-his-500"
    @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
  />
</template>
