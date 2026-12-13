import App from './App'
import { createSSRApp } from 'vue'

// Vue 3 入口：UniApp 通过 createSSRApp 创建应用实例
export function createApp() {
  const app = createSSRApp(App)
  return { app }
}
