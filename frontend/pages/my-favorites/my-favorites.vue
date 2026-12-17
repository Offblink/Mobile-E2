<template>
  <view class="m2-shell page-my-fav">
    <view class="topbar">
      <view class="topbar-inner">
        <view class="back" role="button" aria-label="返回" @click="goBack">
          <text class="back-icon">‹</text>
        </view>
        <text class="topbar-title">收藏</text>
        <view class="spacer" />
      </view>
    </view>

    <FavoritesView
      :items="favorites"
      @open="openDetail"
      @longpress="onLongPress"
      @discover="goDiscover"
    />
  </view>
</template>

<script setup>
import { onHide, onLoad, onReady, onShow, onUnload } from '@dcloudio/uni-app'
import FavoritesView from '@/components/FavoritesView/FavoritesView.vue'
import { useFavorites } from '@/composables/useFavorites'

const { favorites, refresh, openDetail, onLongPress, goDiscover } = useFavorites()

function goBack() {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
    return
  }
  uni.switchTab({ url: '/pages/mine/mine' })
}

onLoad(() => {
  console.log('[lifecycle] my-favorites onLoad')
  refresh()
})

onShow(() => {
  console.log('[lifecycle] my-favorites onShow')
  refresh()
})

onReady(() => {
  console.log('[lifecycle] my-favorites onReady')
})

onHide(() => {
  console.log('[lifecycle] my-favorites onHide')
})

onUnload(() => {
  console.log('[lifecycle] my-favorites onUnload')
})
</script>

<style scoped>
.page-my-fav {
  padding-top: calc(88rpx + env(safe-area-inset-top));
}

.topbar {
  position: fixed;
  top: 0;
  left: 50%;
  right: auto;
  width: 100%;
  max-width: 480px;
  transform: translateX(-50%);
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

.spacer {
  width: 88rpx;
  height: 88rpx;
}

/* #ifdef MP-WEIXIN */
.page-my-fav {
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
