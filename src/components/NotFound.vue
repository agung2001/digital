<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { isCommandPaletteOpen } from '@/state'
import { currentPath, currentSearch, handleInternalClick } from '@/lib/router'

// The static 404 page is shared by every unknown URL, so render a neutral path
// on the server/first paint and fill in the real path after mount.
const isMounted = ref(false)
const requestedPath = computed(() =>
  isMounted.value ? `${currentPath.value}${currentSearch.value}` || '/' : '/',
)

// Default to the non-Mac label so SSR and the first client render match.
const searchShortcut = ref('Ctrl K')

onMounted(() => {
  isMounted.value = true
  if (/Mac|iPhone|iPad|iPod/.test(navigator.platform)) searchShortcut.value = '⌘K'
})

const openSearch = () => {
  isCommandPaletteOpen.value = true
}

const quickLinks = [
  {
    title: 'Katalog Produk',
    subtitle: 'Jelajahi semua produk digital',
    href: '/#products',
    icon: 'box-open',
    external: false,
    internal: true,
    iconClass: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    hoverClass: 'hover:border-teal-500/40 hover:shadow-teal-500/10',
  },
  {
    title: 'Komunitas Belajar',
    subtitle: 'Gabung & diajarin sampai bisa',
    href: 'https://lynk.id/agungsundoro/px748k3j0nvp',
    icon: 'users',
    external: true,
    internal: false,
    iconClass: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    hoverClass: 'hover:border-cyan-500/40 hover:shadow-cyan-500/10',
  },
  {
    title: 'Portofolio',
    subtitle: 'Kunjungi agungsundoro.com',
    href: 'https://agungsundoro.com',
    icon: 'up-right-from-square',
    external: true,
    internal: false,
    iconClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    hoverClass: 'hover:border-blue-500/40 hover:shadow-blue-500/10',
  },
]
</script>

<template>
  <section
    id="not-found"
    class="relative flex min-h-[calc(100vh-12rem)] items-center overflow-hidden pt-28 pb-10 sm:pt-36 sm:pb-16"
  >
    <!-- Ambient Spotlight Glow -->
    <div
      class="pointer-events-none absolute top-4 left-1/2 -z-10 h-[320px] w-[340px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-teal-500/15 via-cyan-500/10 to-blue-500/5 blur-[120px] sm:h-[480px] sm:w-[680px]"
      aria-hidden="true"
    ></div>

    <div class="mx-auto w-full max-w-5xl px-4 sm:px-6">
      <!-- Top Announcement Badge -->
      <div class="vault-card-animate flex justify-center">
        <div
          class="inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-white/80 px-3.5 py-1.5 shadow-sm backdrop-blur-md transition-all duration-300 hover:border-teal-500/40 dark:border-teal-500/30 dark:bg-zinc-900/80"
        >
          <span class="relative flex h-2 w-2">
            <span
              class="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75"
            ></span>
            <span class="relative inline-flex h-2 w-2 rounded-full bg-teal-500"></span>
          </span>
          <span class="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Error 404 &middot; Halaman Tidak Ditemukan
          </span>
        </div>
      </div>

      <!-- 404 Visual -->
      <div
        class="vault-card-animate relative mx-auto mt-8 flex select-none items-center justify-center"
        style="animation-delay: 80ms"
      >
        <!-- Ping rings behind the number -->
        <div class="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden="true">
          <span class="absolute h-40 w-40 rounded-full border border-teal-500/20 sm:h-64 sm:w-64"></span>
          <span
            class="absolute h-56 w-56 animate-pulse-glow rounded-full border border-teal-500/10 sm:h-[22rem] sm:w-[22rem]"
          ></span>
          <span
            class="absolute h-32 w-64 rounded-full bg-teal-500/10 blur-3xl sm:h-40 sm:w-96"
          ></span>
        </div>

        <!-- Floating glass chips (desktop) -->
        <div
          class="animate-float absolute -left-2 top-2 hidden items-center gap-2 rounded-2xl border border-zinc-200/80 bg-white/70 px-3.5 py-2.5 text-left shadow-lg shadow-zinc-900/5 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/70 sm:flex"
          aria-hidden="true"
        >
          <span
            class="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-500/10 text-rose-500 dark:text-rose-400"
          >
            <AppIcon name="triangle-exclamation" class="text-xs" />
          </span>
          <span class="flex flex-col">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Status
            </span>
            <span class="font-mono text-xs font-bold text-zinc-800 dark:text-zinc-100">
              HTTP 404
            </span>
          </span>
        </div>

        <div
          class="animate-float absolute -right-2 bottom-4 hidden items-center gap-2 rounded-2xl border border-zinc-200/80 bg-white/70 px-3.5 py-2.5 text-left shadow-lg shadow-zinc-900/5 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/70 sm:flex"
          style="animation-delay: 1.5s"
          aria-hidden="true"
        >
          <span
            class="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400"
          >
            <AppIcon name="link" class="text-xs" />
          </span>
          <span class="flex flex-col">
            <span class="text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Sinyal
            </span>
            <span class="font-mono text-xs font-bold text-zinc-800 dark:text-zinc-100">
              Terputus
            </span>
          </span>
        </div>

        <!-- The big 404 -->
        <span
          class="pointer-events-none absolute text-[8.5rem] font-black leading-none tracking-tighter text-teal-500/10 blur-2xl sm:text-[13rem]"
          aria-hidden="true"
          >404</span
        >
        <span
          class="relative bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-[8rem] font-black leading-none tracking-tighter text-transparent animate-gradient-shift sm:text-[12rem] lg:text-[14rem]"
          aria-hidden="true"
          >404</span
        >
      </div>

      <!-- Copy -->
      <div
        class="vault-card-animate mx-auto max-w-2xl text-center"
        style="animation-delay: 160ms"
      >
        <h1
          class="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl lg:text-4xl"
        >
          Waduh, halaman ini hilang di ruang digital.
        </h1>
        <p
          class="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base"
        >
          Tautan yang kamu buka mungkin salah ketik, sudah dipindahkan, atau memang tidak pernah
          ada. Tenang, masih banyak aset digital &amp; AI tools yang bisa dijelajahi.
        </p>

        <!-- Requested path chip -->
        <div
          class="mt-6 inline-flex max-w-full items-center gap-2 rounded-xl border border-zinc-200/80 bg-white/70 px-3.5 py-2 font-mono text-xs shadow-sm backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-900/70 sm:text-sm"
        >
          <AppIcon
            name="triangle-exclamation"
            class="shrink-0 text-rose-500 dark:text-rose-400"
          />
          <span class="shrink-0 text-zinc-400 dark:text-zinc-500">GET</span>
          <span class="truncate font-medium text-zinc-700 dark:text-zinc-200">
            {{ requestedPath }}
          </span>
          <span
            class="shrink-0 rounded-md bg-rose-500/10 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400 sm:text-[11px]"
          >
            404
          </span>
        </div>

        <!-- CTA Buttons -->
        <div class="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <a
            href="/"
            class="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-teal-400 hover:via-teal-500 hover:to-cyan-500 hover:shadow-teal-500/40 active:translate-y-0 sm:w-auto sm:text-base"
            @click="handleInternalClick($event, '/')"
          >
            <AppIcon name="house" class="text-xs" />
            <span>Kembali ke Beranda</span>
            <AppIcon
              name="arrow-left"
              class="text-xs transition-transform group-hover:-translate-x-0.5"
            />
          </a>

          <button
            type="button"
            class="group inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-zinc-200/80 bg-white/80 px-6 py-3.5 text-sm font-medium text-zinc-700 shadow-sm backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow hover:ring-teal-500/30 active:translate-y-0 dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-800 dark:hover:ring-teal-400/30 sm:w-auto sm:text-base"
            @click="openSearch"
          >
            <AppIcon name="search" class="text-xs text-teal-500 dark:text-teal-400" />
            <span>Cari Produk</span>
            <span
              class="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400"
            >
              {{ searchShortcut }}
            </span>
          </button>
        </div>
      </div>

      <!-- Quick links -->
      <div class="vault-card-animate mt-14 sm:mt-16" style="animation-delay: 240ms">
        <div class="mb-5 flex items-center justify-center gap-3">
          <div
            class="h-px w-8 bg-gradient-to-r from-transparent to-zinc-300 dark:to-zinc-700 sm:w-16"
          ></div>
          <p
            class="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 sm:text-xs"
          >
            <AppIcon name="bolt" class="text-[10px] text-teal-500" />
            Atau mulai dari sini
          </p>
          <div
            class="h-px w-8 bg-gradient-to-l from-transparent to-zinc-300 dark:to-zinc-700 sm:w-16"
          ></div>
        </div>

        <div class="grid gap-3 sm:grid-cols-3 sm:gap-4">
          <a
            v-for="link in quickLinks"
            :key="link.title"
            :href="link.href"
            :target="link.external ? '_blank' : undefined"
            :rel="link.external ? 'noopener noreferrer' : undefined"
            class="group flex items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white/70 p-4 text-left shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-lg dark:border-zinc-800/80 dark:bg-zinc-900/70 dark:hover:bg-zinc-900"
            :class="link.hoverClass"
            @click="link.internal && handleInternalClick($event, link.href)"
          >
            <span
              class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-hover:scale-110"
              :class="link.iconClass"
            >
              <AppIcon :name="link.icon" class="text-sm" />
            </span>
            <span class="min-w-0 flex-1">
              <span
                class="block text-sm font-bold text-zinc-800 transition-colors group-hover:text-teal-600 dark:text-zinc-100 dark:group-hover:text-teal-400"
              >
                {{ link.title }}
              </span>
              <span class="block truncate text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {{ link.subtitle }}
              </span>
            </span>
            <AppIcon
              :name="link.external ? 'up-right-from-square' : 'arrow-left'"
              class="rotate-180 text-[10px] text-zinc-300 transition-all group-hover:text-teal-500 dark:text-zinc-600 dark:group-hover:text-teal-400"
            />
          </a>
        </div>
      </div>
    </div>
  </section>
</template>
