<script setup>
import { onLaunch, onShow, onHide } from '@dcloudio/uni-app'
import { ensureSeed } from '@/utils/storage'

onLaunch(() => {
  console.log('[lifecycle] app onLaunch')
  // 首次启动生成稳定的推荐扰动种子
  ensureSeed()
})

onShow(() => {
  console.log('[lifecycle] app onShow')
})

onHide(() => {
  console.log('[lifecycle] app onHide')
})
</script>

<style>
page,
.m2-shell {
  /* —— 纸页色板 —— */
  --m2-bg: #fbf7ef;
  --m2-bg-deep: #f3ede2;
  --m2-surface: #ffffff;
  --m2-surface-2: #f7f2e8;
  --m2-ink: #211c14;
  --m2-ink-2: #6e675c;
  --m2-muted: #756d60;
  --m2-line: rgba(33, 28, 20, 0.1);
  --m2-track: rgba(33, 28, 20, 0.06);
  --m2-accent: #2f6b4f;
  --m2-accent-press: #24543d;
  --m2-danger: #a33a2e;
  --m2-scrim: rgba(24, 21, 18, 0.48);
  /* —— 间距 / 圆角 —— */
  --m2-s1: 8rpx;
  --m2-s2: 12rpx;
  --m2-s3: 16rpx;
  --m2-s4: 24rpx;
  --m2-s5: 32rpx;
  --m2-s6: 48rpx;
  --m2-r-chip: 16rpx;
  --m2-r-card: 24rpx;
  --m2-r-sheet: 32rpx;
  --m2-r-pill: 999rpx;
  /* —— 动效 —— */
  --m2-spatial: cubic-bezier(0.34, 1.56, 0.64, 1);
  --m2-damped: cubic-bezier(0.2, 0, 0, 1);
  --m2-zoom-ease: cubic-bezier(0.4, 0, 0.2, 1);
  --m2-zoom-in: 280ms;
  --m2-zoom-out: 240ms;

  min-height: 100vh;
  color: var(--m2-ink);
  font-family: -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', sans-serif;
  font-size: 28rpx;
  line-height: 1.5;
  -webkit-tap-highlight-color: transparent;
}

page {
  background: var(--m2-bg-deep);
  overflow-x: hidden;
}

view,
text,
button,
input,
canvas {
  box-sizing: border-box;
}

/* 页面外壳：桌面端 480px 居中 */
.m2-shell {
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  background: var(--m2-bg);
  padding-bottom: env(safe-area-inset-bottom);
  overflow-x: hidden;
}

/* 带原生 tabBar 的页面留出底部空间 */
.m2-shell--tab {
  padding-bottom: calc(130rpx + env(safe-area-inset-bottom));
}

/* 按钮统一重置：去掉 UniApp 默认边框与背景 */
button {
  margin: 0;
  padding: 0;
  background: transparent;
  border: none;
  border-radius: 0;
  line-height: normal;
  font-size: inherit;
  color: inherit;
}

button::after {
  border: none;
}

.m2-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  padding: 0 32rpx;
  border-radius: var(--m2-r-pill);
  font-size: 28rpx;
  font-weight: 500;
  line-height: 1;
  transition: transform 120ms var(--m2-spatial), background-color 120ms var(--m2-damped);
}

.m2-btn:active {
  transform: scale(0.96);
}

.m2-btn-primary {
  background: var(--m2-accent);
  color: #fff;
}

.m2-btn-primary:active {
  background: var(--m2-accent-press);
}

.m2-btn-ghost {
  background: var(--m2-surface);
  color: var(--m2-ink);
  border: 1px solid var(--m2-line);
}

.m2-btn:disabled,
.m2-btn[disabled] {
  opacity: 0.4;
}

.m2-noselect {
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

/* H5 原生 tabBar 在桌面端与 480px 内容区对齐 */
/* #ifdef H5 */
uni-tabbar .uni-tabbar {
  left: 50% !important;
  right: auto !important;
  width: 100%;
  max-width: 480px;
  transform: translateX(-50%);
}
/* #endif */

/* 桌面端可见的键盘焦点环 */
/* #ifdef H5 */
input:focus-visible,
button:focus-visible,
.m2-focusable:focus-visible {
  outline: 2px solid var(--m2-accent);
  outline-offset: 2px;
}
/* #endif */

/* #ifndef MP-WEIXIN */
@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
/* #endif */
</style>
