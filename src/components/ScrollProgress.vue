<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const barRef = ref<HTMLElement | null>(null)
let raf = 0

const update = () => {
  raf = 0
  const doc = document.documentElement
  const max = doc.scrollHeight - window.innerHeight
  const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
  if (barRef.value) {
    barRef.value.style.transform = `scaleX(${progress.toFixed(4)})`
  }
}

const schedule = () => {
  if (!raf) raf = requestAnimationFrame(update)
}

onMounted(() => {
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
  update()
})

onUnmounted(() => {
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  if (raf) cancelAnimationFrame(raf)
})
</script>

<template>
  <div class="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1" aria-hidden="true">
    <div
      ref="barRef"
      class="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-500 shadow-[0_0_12px_rgba(20,184,166,0.6)] will-change-transform"
    ></div>
  </div>
</template>
