<template>
  <view class="mask" @click.stop="onCancel">
    <view class="mask-body" @click.stop>
      <text class="mask-title">不再推荐这张卡片？</text>
      <text class="mask-sub">将减少「{{ tag }}」相关内容</text>
      <button
        class="mask-primary"
        :loading="loading"
        :disabled="loading"
        @click.stop="onConfirm"
      >
        不再推荐
      </button>
      <button class="mask-ghost" :disabled="loading" @click.stop="onCancel">取消</button>
    </view>
  </view>
</template>

<script setup>
defineProps({
  tag: { type: String, default: '内容' },
  loading: { type: Boolean, default: false }
})

const emit = defineEmits(['mask-confirm', 'mask-cancel'])

function onConfirm() {
  emit('mask-confirm')
}

function onCancel() {
  emit('mask-cancel')
}
</script>

<style scoped>
.mask {
  position: absolute;
  inset: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24rpx;
  background: var(--m2-scrim);
  -webkit-backdrop-filter: blur(12px) saturate(0.9);
  backdrop-filter: blur(12px) saturate(0.9);
  animation: mask-in 180ms var(--m2-damped);
}

/* 不支持 backdrop-filter 时回退为更深的纯色雨幕 */
/* #ifndef MP-WEIXIN */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .mask {
    background: rgba(24, 21, 18, 0.72);
  }
}
/* #endif */

.mask-body {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: body-in 180ms var(--m2-spatial);
}

.mask-title {
  font-size: 24rpx;
  line-height: 34rpx;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.95);
  text-align: center;
}

.mask-sub {
  margin-top: 8rpx;
  font-size: 20rpx;
  line-height: 30rpx;
  color: rgba(255, 255, 255, 0.65);
  text-align: center;
}

.mask-primary {
  margin-top: 24rpx;
  width: 100%;
  height: 88rpx;
  border-radius: var(--m2-r-pill);
  background: #fff;
  color: var(--m2-ink);
  font-size: 28rpx;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 120ms var(--m2-spatial);
}

.mask-primary:active {
  transform: scale(0.96);
}

.mask-ghost {
  margin-top: 10rpx;
  height: 72rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.8);
  font-size: 20rpx;
  line-height: 30rpx;
}

@keyframes mask-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes body-in {
  from {
    transform: scale(0.98);
  }
  to {
    transform: scale(1);
  }
}
</style>
