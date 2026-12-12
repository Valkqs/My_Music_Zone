<script setup>
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

defineProps({
  currentPage: { type: Number, required: true },
  totalPages: { type: Number, required: true },
})
defineEmits(['page-changed'])
</script>

<template>
  <nav v-if="totalPages > 1" aria-label="分页">
    <button class="icon-button" title="上一页" :disabled="currentPage <= 1" @click="$emit('page-changed', currentPage - 1)">
      <ChevronLeft :size="20" />
    </button>
    <span aria-live="polite">{{ currentPage }} / {{ totalPages }}</span>
    <button class="icon-button" title="下一页" :disabled="currentPage >= totalPages" @click="$emit('page-changed', currentPage + 1)">
      <ChevronRight :size="20" />
    </button>
  </nav>
</template>

<style scoped>
nav {
  margin-top: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  color: var(--muted);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
</style>
