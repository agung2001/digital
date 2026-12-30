<script setup lang="ts">
import { computed } from 'vue'
import chatgpt from '@/assets/thesvg/chatgpt.svg?raw'
import gemini from '@/assets/thesvg/gemini.svg?raw'
import claude from '@/assets/thesvg/claude.svg?raw'
import midjourney from '@/assets/thesvg/midjourney.svg?raw'
import obsidian from '@/assets/thesvg/obsidian.svg?raw'
import canva from '@/assets/thesvg/canva.svg?raw'

const icons: Record<string, string> = {
  chatgpt,
  gemini,
  claude,
  midjourney,
  obsidian,
  canva,
}

const props = defineProps<{ name: string }>()

const svg = computed(() => icons[props.name] ?? '')
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center [&_svg]:h-full [&_svg]:w-full"
    aria-hidden="true"
    v-html="svg"
  ></span>
</template>
