<template>
  <view class="m2-shell m2-shell--tab page-fav">
    <view class="head">
      <view class="head-top">
        <view class="back" role="button" aria-label="返回" @click="goBack">
          <text class="back-icon">‹</text>
        </view>
        <view class="title-row">
          <text class="h1">收藏</text>
          <text v-if="favorites.length" class="count">{{ favorites.length }}</text>
        </view>
      </view>
      <text class="sub">只存在这台设备</text>
    </view>

    <view class="feed">
      <view v-if="!favorites.length" class="fav-empty">
        <view class="empty-art">
          <view class="art-block b1" />
          <view class="art-block b2" />
          <view class="art-block b3" />
        </view>
        <text class="empty-title">还没有收藏</text>
        <text class="empty-desc">看到喜欢的，长按或进详情收藏</text>
        <button class="m2-btn m2-btn-primary empty-btn" @click="goHome">去发现</button>
      </view>

      <MasonryFeed
        v-else
        :items="favorites"
        :enable-mask="false"
        @card-tap="openDetail"
        @card-longpress="onLongPress"
      />
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onHide, onLoad, onReady, onShow, onUnload } from '@dcloudio/uni-app'
import MasonryFeed from '@/components/MasonryFeed/MasonryFeed.vue'
import { KEYS, get, getFavorites, remove, removeFavorite } from '@/utils/storage'

const favorites = ref([])

function refresh() {
  favorites.value = getFavorites().slice().sort((a, b) => {
    return Number(b.savedAt || 0) - Number(a.savedAt || 0)
  })
}

function openDetail(item) {
  uni.navigateTo({ url: `/pages/detail/detail?id=${item.id}` })
}

function onLongPress(item) {
  uni.showActionSheet({
    itemList: ['取消收藏'],
    cancelText: '取消',
    success: (res) => {
      if (res.tapIndex !== 0) return
      removeFavorite(item.id)
      refresh()
      uni.showToast({ title: '已取消收藏', icon: 'none' })
    }
  })
}

function goHome() {
  uni.switchTab({ url: '/pages/index/index' })
}

function goBack() {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
    return
  }
  const from = get(KEYS.favBack, '')
  remove(KEYS.favBack)
  uni.switchTab({ url: from === 'mine' ? '/pages/mine/mine' : '/pages/index/index' })
}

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

.head-top {
  display: flex;
  align-items: center;
  margin-left: -16rpx;
}

.back {
  width: 72rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.back-icon {
  font-size: 48rpx;
  line-height: 1;
  color: var(--m2-ink);
  margin-top: -6rpx;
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

.sub {
  display: block;
  margin-top: 6rpx;
  font-size: 22rpx;
  line-height: 32rpx;
  color: var(--m2-muted);
}

.feed {
  padding: 0 24rpx;
}

.fav-empty {
  padding: 96rpx 48rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.empty-art {
  position: relative;
  width: 220rpx;
  height: 200rpx;
}

.art-block {
  position: absolute;
  width: 130rpx;
  height: 150rpx;
  border-radius: 20rpx;
}

.b1 {
  left: 16rpx;
  top: 28rpx;
  background: #22303c;
  transform: rotate(-10deg);
}

.b2 {
  left: 52rpx;
  top: 12rpx;
  background: #3f5b45;
  transform: rotate(3deg);
}

.b3 {
  left: 84rpx;
  top: 30rpx;
  background: #a85c42;
  transform: rotate(12deg);
}

.empty-title {
  margin-top: 32rpx;
  font-size: 32rpx;
  line-height: 44rpx;
  font-weight: 600;
  color: var(--m2-ink);
}

.empty-desc {
  margin-top: 12rpx;
  font-size: 24rpx;
  line-height: 38rpx;
  color: var(--m2-ink-2);
}

.empty-btn {
  margin-top: 40rpx;
  min-width: 240rpx;
}
</style>