<script setup lang="ts">
import AnimatedNumber from './AnimatedNumber.vue'
import AppIcon from './AppIcon.vue'
import ToolsMarquee from './ToolsMarquee.vue'

defineProps<{
  currentText: string
  productCount: number
  stats: {
    image: number
    video: number
    text: number
    application: number
  }
  isMounted: boolean
}>()

const scrollToProducts = () => {
  const el = document.getElementById('products')
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' })
  }
}
</script>

<template>
  <section id="hero" class="relative pt-28 sm:pt-36 pb-12 sm:pb-16 overflow-hidden">
    <!-- Ambient Spotlight Glow -->
    <div
      class="absolute top-12 left-1/2 -translate-x-1/2 w-[350px] sm:w-[650px] h-[300px] sm:h-[450px] bg-gradient-to-tr from-teal-500/15 via-cyan-500/10 to-blue-500/5 blur-[120px] rounded-full pointer-events-none -z-10"
      aria-hidden="true"
    ></div>

    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div
        class="text-center"
        :class="isMounted ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'"
        style="transition: all 0.8s cubic-bezier(0.16, 1, 0.3, 1)"
      >
        <!-- Top Announcement Badge -->
        <div
          class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-zinc-900/80 border border-teal-500/20 dark:border-teal-500/30 backdrop-blur-md shadow-sm mb-6 hover:border-teal-500/40 transition-all duration-300"
        >
          <span class="relative flex h-2 w-2">
            <span
              class="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"
            ></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
          </span>
          <span class="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Ekosistem Aset Digital &amp; AI Tools No. 1
          </span>
        </div>

        <!-- Main Headline -->
        <h1
          class="text-4xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl md:text-6xl lg:text-7xl mb-5 leading-[1.12]"
        >
          Agung Sundoro
          <br />
          <span
            class="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 animate-gradient-shift"
            >{{ currentText }}</span
          >
          <span
            class="inline-block w-[3px] sm:w-[4px] h-9 sm:h-12 lg:h-14 bg-teal-500 ml-1 sm:ml-1.5 animate-pulse align-middle rounded-full"
          ></span>
        </h1>

        <!-- Supporting Subtitle -->
        <p
          class="text-base sm:text-lg lg:text-xl text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-2xl sm:max-w-3xl mx-auto mb-8 font-normal"
        >
          Koleksi produk digital premium untuk membantu bisnis Anda berkembang dengan teknologi AI.
          Dapatkan prompt siap pakai, template otomatisasi, software, hingga AI tools terbaik, dan
          gabung
          <a
            href="https://lynk.id/agungsundoro/px748k3j0nvp"
            target="_blank"
            rel="noopener noreferrer"
            class="text-teal-600 dark:text-teal-400 hover:text-teal-500 dark:hover:text-teal-300 font-semibold underline decoration-2 decoration-teal-500/30 hover:decoration-teal-500 transition-all inline-flex items-center gap-1"
          >
            komunitas belajar kami untuk diajarin sampai bisa
            <AppIcon name="up-right-from-square" class="text-xs" /> </a
          >.
        </p>

        <!-- CTA Buttons -->
        <div class="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-10">
          <button
            @click="scrollToProducts"
            class="group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full font-semibold text-white bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 hover:from-teal-400 hover:via-teal-500 hover:to-cyan-500 shadow-lg shadow-teal-500/25 hover:shadow-teal-500/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 text-sm sm:text-base cursor-pointer"
          >
            <span>Jelajahi Katalog Produk</span>
            <AppIcon
              name="arrow-down"
              class="text-xs transition-transform group-hover:translate-y-0.5"
            />
          </button>

          <a
            href="https://lynk.id/agungsundoro/px748k3j0nvp"
            target="_blank"
            rel="noopener noreferrer"
            class="group w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-medium text-zinc-700 dark:text-zinc-200 bg-white/80 dark:bg-zinc-800/80 hover:bg-white dark:hover:bg-zinc-800 border border-zinc-200/80 dark:border-zinc-700/80 shadow-sm hover:shadow hover:-translate-y-0.5 active:translate-y-0 backdrop-blur-sm transition-all duration-300 text-sm sm:text-base cursor-pointer"
          >
            <AppIcon name="users" class="text-teal-500 dark:text-teal-400 text-xs" />
            <span>Gabung Komunitas</span>
            <span
              class="inline-flex items-center text-[10px] font-semibold text-teal-700 dark:text-teal-300 bg-teal-500/15 px-2 py-0.5 rounded-full ml-1"
            >
              Diajarin Sampai Bisa ✨
            </span>
          </a>
        </div>

        <!-- Trust Signals / Perks -->
        <div
          class="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400 mb-10"
        >
          <div class="inline-flex items-center gap-1.5">
            <AppIcon name="circle-check" class="text-teal-500 text-xs" />
            <span>Akses Sekali untuk Selamanya</span>
          </div>
          <div class="inline-flex items-center gap-1.5">
            <AppIcon name="circle-check" class="text-teal-500 text-xs" />
            <span>Update Materi &amp; Prompt Rutin</span>
          </div>
          <div class="inline-flex items-center gap-1.5">
            <AppIcon name="circle-check" class="text-teal-500 text-xs" />
            <span>Grup Diskusi &amp; Bimbingan</span>
          </div>
        </div>

        <!-- Stats Dashboard Card -->
        <div
          class="max-w-4xl mx-auto bg-white/70 dark:bg-zinc-900/70 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 shadow-xl shadow-zinc-900/5 dark:shadow-black/40"
        >
          <div class="grid grid-cols-1 sm:grid-cols-5 gap-3 sm:gap-4">
            <!-- Produk -->
            <div
              class="flex flex-col items-center justify-center p-3 rounded-xl sm:rounded-2xl bg-teal-500/5 dark:bg-teal-500/10 border border-teal-500/15 transition-all hover:scale-[1.02]"
            >
              <div
                class="flex items-center gap-1.5 text-teal-600 dark:text-teal-400 text-xs font-semibold uppercase tracking-wider mb-1"
              >
                <AppIcon name="box-open" class="text-[11px]" />
                <span>Produk</span>
              </div>
              <span
                class="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                <AnimatedNumber :value="productCount" />
              </span>
              <span class="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 font-medium"
                >Koleksi Teruji</span
              >
            </div>

            <!-- Materi -->
            <div
              class="flex flex-col items-center justify-center p-3 rounded-xl sm:rounded-2xl bg-cyan-500/5 dark:bg-cyan-500/10 border border-cyan-500/15 transition-all hover:scale-[1.02]"
            >
              <div
                class="flex items-center gap-1.5 text-cyan-600 dark:text-cyan-400 text-xs font-semibold uppercase tracking-wider mb-1"
              >
                <AppIcon name="book-open" class="text-[11px]" />
                <span>Materi</span>
              </div>
              <span
                class="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                <AnimatedNumber :value="stats.text" />
              </span>
              <span class="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 font-medium"
                >Modul &amp; Panduan</span
              >
            </div>

            <!-- Gambar -->
            <div
              class="flex flex-col items-center justify-center p-3 rounded-xl sm:rounded-2xl bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/15 transition-all hover:scale-[1.02]"
            >
              <div
                class="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider mb-1"
              >
                <AppIcon name="image" class="text-[11px]" />
                <span>Gambar</span>
              </div>
              <span
                class="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                <AnimatedNumber :value="stats.image" />
              </span>
              <span class="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 font-medium"
                >Aset &amp; Visual</span
              >
            </div>

            <!-- Video -->
            <div
              class="flex flex-col items-center justify-center p-3 rounded-xl sm:rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/15 transition-all hover:scale-[1.02]"
            >
              <div
                class="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 text-xs font-semibold uppercase tracking-wider mb-1"
              >
                <AppIcon name="film" class="text-[11px]" />
                <span>Video</span>
              </div>
              <span
                class="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                <AnimatedNumber :value="stats.video" />
              </span>
              <span class="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 font-medium"
                >Tutorial &amp; FX</span
              >
            </div>

            <!-- Aplikasi -->
            <div
              class="flex flex-col items-center justify-center p-3 rounded-xl sm:rounded-2xl bg-violet-500/5 dark:bg-violet-500/10 border border-violet-500/15 transition-all hover:scale-[1.02]"
            >
              <div
                class="flex items-center gap-1.5 text-violet-600 dark:text-violet-400 text-xs font-semibold uppercase tracking-wider mb-1"
              >
                <AppIcon name="cubes" class="text-[11px]" />
                <span>Aplikasi</span>
              </div>
              <span
                class="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50"
              >
                <AnimatedNumber :value="stats.application" />
              </span>
              <span class="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 font-medium"
                >Software &amp; Bot</span
              >
            </div>
          </div>
        </div>

        <!-- Horizontal Marquee Logo Section -->
        <!-- Horizontal Marquee Logo Section -->
        <div class="mt-14 sm:mt-18 pt-2">
          <ToolsMarquee />
        </div>
      </div>
    </div>
  </section>
</template>
