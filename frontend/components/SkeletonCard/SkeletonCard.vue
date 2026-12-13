<template>
  <view class="skel">
    <view class="skel-cover" :style="{ aspectRatio: String(factor) }">
      <view class="shimmer" />
      <view class="skel-pill" />
      <view class="skel-title" />
      <view class="skel-title short" />
    </view>
    <view class="skel-foot">
      <view class="skel-dot" />
      <view class="skel-line" />
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { ratioAspect } from '@/utils/colors'

const props = defineProps({
  ratio: { type: String, default: 'PORTRAIT' }
})

const factor = computed(() => Math.round(ratioAspect(props.ratio) * 1000) / 1000)
</script>

<style scoped>
.skel {
  width: 100%;
  border-radius: var(--m2-r-card);
  overflow: hidden;
  background: var(--m2-surface);
}

.skel-cover {
  position: relative;
  width: 100%;
  background: var(--m2-track);
  overflow: hidden;
}

.shimmer {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    100deg,
    rgba(255, 255, 255, 0) 20%,
    rgba(255, 255, 255, 0.55) 50%,
    rgba(255, 255, 255, 0) 80%
  );
  transform: translateX(-100%);
  animation: shimmer 1.2s linear infinite;
}

.skel-pill {
  position: absolute;
  top: 20rpx;
  left: 20rpx;
  width: 72rpx;
  height: 28rpx;
  border-radius: var(--m2-r-chip);
  background: rgba(255, 255, 255, 0.5);
}

.skel-title {
  position: absolute;
  left: 24rpx;
  right: 24rpx;
  bottom: 52rpx;
  height: 24rpx;
  border-radius: 8rpx;
  background: rgba(255, 255, 255, 0.45);
}

.skel-title.short {
  bottom: 20rpx;
  right: 40%;
}

.skel-foot {
  height: 72rpx;
  padding: 0 20rpx;
  display: flex;
  align-items: center;
  border-top: 1px solid var(--m2-line);
}

.skel-dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  background: var(--m2-track);
  margin-right: 10rpx;
}

.skel-line {
  width: 90rpx;
  height: 18rpx;
  border-radius: 6rpx;
  background: var(--m2-track);
}

@keyframes shimmer {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(100%);
  }
}
</style>
