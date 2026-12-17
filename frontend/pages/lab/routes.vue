<template>
  <view class="m2-shell page-lab">
    <view class="topbar">
      <view class="topbar-inner">
        <view class="back" role="button" aria-label="返回" @click="goBack">
          <text class="back-icon">‹</text>
        </view>
        <text class="topbar-title">路由演示</text>
        <view class="back" />
      </view>
    </view>

    <view class="body">
      <view class="note">
        <text class="note-title">课程任务 2 验收入口</text>
        <text class="note-text">这不是产品功能；报告截图后可从「我的 → 实验信息」移除。</text>
      </view>

      <view class="panel">
        <text class="panel-label">当前页面</text>
        <text class="panel-value">/pages/lab/routes{{ from ? '?from=' + from : '' }}</text>
        <text v-if="from === 'redirect'" class="panel-ok">
          redirectTo 成功：当前页已被替换，页面栈没有增加。
        </text>
        <text class="panel-value">页面栈深度：{{ stackDepth }}</text>
      </view>

      <view class="actions">
        <button class="m2-btn m2-btn-primary" @click="demoNavigateTo">
          navigateTo 打开详情
        </button>
        <button class="m2-btn m2-btn-ghost" @click="demoRedirectTo">
          redirectTo 替换本页
        </button>
        <button class="m2-btn m2-btn-ghost" @click="demoSwitchTab">
          switchTab 回首页
        </button>
        <button class="m2-btn m2-btn-ghost" @click="demoReLaunch">
          reLaunch 关闭所有页回首页
        </button>
        <button class="m2-btn m2-btn-ghost" @click="goBack">navigateBack 返回</button>
      </view>

      <view v-if="lastAction" class="log">
        <text class="log-text">最近一次：{{ lastAction }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onHide, onLoad, onReady, onShow, onUnload } from '@dcloudio/uni-app'

const from = ref('')
const stackDepth = ref(1)
const lastAction = ref('')

function updateDepth() {
  stackDepth.value = getCurrentPages().length
}

function demoNavigateTo() {
  lastAction.value = 'navigateTo → 详情（可返回）'
  uni.navigateTo({ url: '/pages/detail/detail?id=1' })
}

function demoRedirectTo() {
  lastAction.value = 'redirectTo → 本页（替换当前页）'
  uni.redirectTo({ url: '/pages/lab/routes?from=redirect' })
}

function demoSwitchTab() {
  lastAction.value = 'switchTab → 首页'
  uni.switchTab({ url: '/pages/index/index' })
}

function demoReLaunch() {
  lastAction.value = 'reLaunch → 首页（关闭所有页面）'
  uni.reLaunch({ url: '/pages/index/index' })
}

function goBack() {
  const pages = getCurrentPages()
  if (pages.length <= 1) {
    uni.reLaunch({ url: '/pages/index/index' })
    return
  }
  uni.navigateBack()
}

onLoad((options) => {
  console.log('[lifecycle] lab-routes onLoad', options)
  from.value = (options && options.from) || ''
  updateDepth()
})

onShow(() => {
  console.log('[lifecycle] lab-routes onShow')
  updateDepth()
})

onReady(() => {
  console.log('[lifecycle] lab-routes onReady')
})

onHide(() => {
  console.log('[lifecycle] lab-routes onHide')
})

onUnload(() => {
  console.log('[lifecycle] lab-routes onUnload')
})
</script>

<style scoped>
.page-lab {
  padding-top: calc(88rpx + env(safe-area-inset-top));
}

.topbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 20;
  background: var(--m2-bg);
  border-bottom: 1px solid var(--m2-line);
  padding-top: env(safe-area-inset-top);
}

.topbar-inner {
  max-width: 480px;
  margin: 0 auto;
  height: 88rpx;
  padding: 0 16rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.back {
  width: 88rpx;
  height: 88rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.back-icon {
  font-size: 48rpx;
  line-height: 1;
  color: var(--m2-ink);
  margin-top: -6rpx;
}

.topbar-title {
  font-size: 28rpx;
  line-height: 40rpx;
  font-weight: 500;
  color: var(--m2-ink);
}

.body {
  padding: 24rpx;
}

.note {
  padding: 20rpx 24rpx;
  border-radius: var(--m2-r-card);
  background: rgba(47, 107, 79, 0.08);
  display: flex;
  flex-direction: column;
}

.note-title {
  font-size: 26rpx;
  line-height: 36rpx;
  font-weight: 600;
  color: var(--m2-accent);
}

.note-text {
  margin-top: 6rpx;
  font-size: 22rpx;
  line-height: 34rpx;
  color: var(--m2-ink-2);
}

.panel {
  margin-top: 24rpx;
  padding: 24rpx;
  background: var(--m2-surface);
  border: 1px solid var(--m2-line);
  border-radius: var(--m2-r-card);
  display: flex;
  flex-direction: column;
}

.panel-label {
  font-size: 22rpx;
  line-height: 32rpx;
  color: var(--m2-muted);
}

.panel-value {
  margin-top: 6rpx;
  font-family: 'SF Mono', Consolas, monospace;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--m2-ink);
  word-break: break-all;
}

.panel-ok {
  margin-top: 12rpx;
  font-size: 22rpx;
  line-height: 34rpx;
  color: var(--m2-accent);
}

.actions {
  margin-top: 32rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.log {
  margin-top: 32rpx;
  padding: 20rpx 24rpx;
  border-radius: var(--m2-r-card);
  background: var(--m2-surface-2);
}

.log-text {
  font-size: 22rpx;
  line-height: 34rpx;
  color: var(--m2-ink-2);
}

/* #ifdef MP-WEIXIN */
.page-lab {
  padding-top: calc(88rpx + var(--status-bar-height));
}
.topbar {
  padding-top: var(--status-bar-height);
}
.topbar-inner {
  padding-right: 210rpx;
}
/* #endif */
</style>
