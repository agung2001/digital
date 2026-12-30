<script setup lang="ts">
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer>
    <div class="border-t border-zinc-200/60 py-5 dark:border-white/10">
      <div class="flex items-center justify-center">
        <p class="text-xs text-zinc-400 dark:text-zinc-500">
          &copy; {{ currentYear }}
          <a
            href="https://agungsundoro.com"
            target="_blank"
            rel="noopener noreferrer"
            class="font-medium text-zinc-500 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-teal-600 hover:decoration-teal-500 dark:text-zinc-400 dark:decoration-zinc-600 dark:hover:text-teal-400 dark:hover:decoration-teal-400"
          >
            Agung Sundoro</a
          >. All rights reserved.
        </p>
      </div>
    </div>
  </footer>
</template>
