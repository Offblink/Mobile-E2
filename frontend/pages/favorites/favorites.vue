<template>
  <view class="m2-shell m2-shell--tab page-fav">
    <view class="head">
      <view class="title-row">
        <text class="h1">收藏</text>
        <text v-if="favorites.length" class="count">{{ favorites.length }}</text>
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

onLoad(() => {
  console.log('[lifecycle] favorites onLoad')
  refresh()
})

onShow(() => {
  console.log('[lifecycle] favorites onShow')
  refresh()
})

onReady(() => {
  console.log('[lifecycle] favorites onReady')
})

onHide(() => {
  console.log('[lifecycle] favorites onHide')
})

onUnload(() => {
  console.log('[lifecycle] favorites onUnload')
})
</script>

<style scoped>
.head {
  padding: 40rpx 24rpx 24rpx;
}

.title-row {
  display: flex;
  align-items: baseline;
}

.h1 {
  font-size: 40rpx;
  line-height: 52rpx;
  font-weight: 600;
  color: var(--m2-ink);
}

.count {
  margin-left: 12rpx;
  font-size: 28rpx;
  line-height: 40rpx;
  font-weight: 500;
  color: var(--m2-ink);
}

/* #ifdef MP-WEIXIN */
.head {
  padding-top: calc(var(--status-bar-height) + 88rpx);
}
/* #endif */
</style>
