<template>
  <view class="feed">
    <view v-if="!items.length" class="fav-empty">
      <view class="empty-art">
        <view class="art-block b1" />
        <view class="art-block b2" />
        <view class="art-block b3" />
      </view>
      <text class="empty-title">还没有收藏</text>
      <text class="empty-desc">看到喜欢的，长按或进详情收藏</text>
      <button class="m2-btn m2-btn-primary empty-btn" @click="$emit('discover')">
        去发现
      </button>
    </view>

    <MasonryFeed
      v-else
      :items="items"
      :enable-mask="false"
      @card-tap="$emit('open', $event)"
      @card-longpress="$emit('longpress', $event)"
    />
  </view>
</template>

<script setup>
import MasonryFeed from '@/components/MasonryFeed/MasonryFeed.vue'

defineProps({
  items: { type: Array, default: () => [] }
})

defineEmits(['open', 'longpress', 'discover'])
</script>

<style scoped>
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
