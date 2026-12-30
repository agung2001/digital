<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps<{
  videoId: string
  title: string
  /** Small label above the play button, e.g. "VSL" or "Kenalan". */
  eyebrow?: string
  /** Hide the eyebrow and title labels over the poster. */
  hideLabels?: boolean
  /** Hide only the title label over the poster. */
  hideTitle?: boolean
}>()

const playing = ref(false)
const posterFailed = ref(false)

const poster = computed(() =>
  posterFailed.value
    ? `https://i.ytimg.com/vi/${props.videoId}/hqdefault.jpg`
    : `https://i.ytimg.com/vi/${props.videoId}/maxresdefault.jpg`,
)

const watch = () => {
  playing.value = true
}
</script>

<template>
  <div
    class="group relative aspect-video overflow-hidden rounded-3xl border border-white/60 bg-zinc-950 shadow-2xl shadow-zinc-900/20 backdrop-blur-xl dark:border-white/10 dark:shadow-black/50"
  >
    <template v-if="!playing">
      <img
        :src="poster"
        :alt="title"
        width="1280"
        height="720"
        loading="lazy"
        decoding="async"
        class="h-full w-full object-cover opacity-85 transition-all duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
        @error="posterFailed = true"
      />
      <div
        class="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/15 to-zinc-950/10"
        aria-hidden="true"
      ></div>

      <button
        type="button"
        class="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-3 text-white"
        :aria-label="`Putar video: ${title}`"
        @click="watch"
      >
        <span class="relative flex h-16 w-16 items-center justify-center sm:h-20 sm:w-20">
          <span
            class="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400/30"
          ></span>
          <span
            class="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/15 shadow-2xl backdrop-blur-md transition-all duration-300 group-hover:scale-110 group-hover:bg-teal-500 group-hover:border-teal-400 sm:h-20 sm:w-20"
          >
            <AppIcon name="play" class="ml-1 text-xl sm:text-2xl" />
          </span>
        </span>
        <template v-if="!hideLabels">
          <span
            v-if="eyebrow"
            class="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur-md"
          >
            {{ eyebrow }}
          </span>
          <span
            v-if="!hideTitle"
            class="max-w-[85%] rounded-full border border-white/15 bg-zinc-950/50 px-4 py-1.5 text-xs font-medium backdrop-blur-md sm:text-sm"
          >
            {{ title }}
          </span>
        </template>
      </button>
    </template>

    <iframe
      v-else
      :src="`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`"
      :title="title"
      class="absolute inset-0 h-full w-full border-0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowfullscreen
    ></iframe>
  </div>
</template>
