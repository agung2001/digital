import './assets/main.css'

import { createApp } from 'vue'

import App from './App.vue'
import { initRouter } from '@/lib/router'
const app = createApp(App)

app.mount('#app')
initRouter()
