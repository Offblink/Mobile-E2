<template>
  <view
    v-if="visible && from && from.w"
    class="zoom-flight"
    :style="layerStyle"
    @transitionend="onTransitionEnd"
  >
    <view class="zf-cover" :style="coverStyle">
      <view class="zf-pill">{{ category }}</view>
      <view class="zf-scrim" />
      <text class="zf-title">{{ title }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed, nextTick, onUnmounted, ref, watch } from 'vue'
import { coverBackground } from '@/utils/colors'

const props = defineProps({
  visible: { type: Boolean, default: false },
  from: { type: Object, default: null },
  to: { type: Object, default: null },
  duration: { type: Number, default: 280 },
  colorKey: { type: String, default: 'INK' },
  category: { type: String, default: '' },
  title: { type: String, default: '' }
})

const emit = defineEmits(['done'])

const phase = ref('start')
let startTimer = null
let fallbackTimer = null
let finished = false

const coverStyle = computed(() => ({ background: coverBackground(props.colorKey) }))

const layerStyle = computed(() => {
  const from = props.from
  if (!from || !from.w) return { display: 'none' }
  const to = props.to
  const base = {
    width: `${from.w}px`,
    height: `${from.h}px`,
    transformOrigin: '0 0',
    transition:
      phase.value === 'end'
        ? `transform ${props.duration}ms cubic-bezier(.4,0,.2,1)`
        : 'none'
  }
  if (phase.value === 'start' || !to) {
    return {
      ...base,
      transform: `translate3d(${from.x}px, ${from.y}px, 0) scale(1, 1)`
    }
  }
  // 宽高分开算，不做等比缩放
  return {
    ...base,
    transform: `translate3d(${to.x}px, ${to.y}px, 0) scale(${to.w / from.w}, ${to.h / from.h})`
  }
})

function clearTimers() {
  if (startTimer) {
    clearTimeout(startTimer)
    startTimer = null
  }
  if (fallbackTimer) {
    clearTimeout(fallbackTimer)
    fallbackTimer = null
  }
}

function finish() {
  if (finished) return
  finished = true
  clearTimers()
  emit('done')
}

function onTransitionEnd(event) {
  if (event && event.propertyName && event.propertyName !== 'transform') return
  if (phase.value !== 'end') return
  finish()
}

watch(
  () => [props.visible, props.from, props.to, props.duration],
  () => {
    clearTimers()
    finished = false
    if (!props.visible || !props.from || !props.from.w) return
    phase.value = 'start'
    nextTick(() => {
      // 先让起始 transform 落地一帧，再切到目标矩形
      startTimer = setTimeout(() => {
        phase.value = 'end'
        // transitionend 的兜底，避免动画被中断后页面卡在飞行层
        fallbackTimer = setTimeout(finish, props.duration + 120)
      }, 24)
    })
  },
  { immediate: true, deep: true }
)

onUnmounted(clearTimers)
</script>

<style scoped>
.zoom-flight {
  position: fixed;
  left: 0;
  top: 0;
  z-index: 60;
  overflow: hidden;
  border-radius: var(--m2-r-card);
  pointer-events: none;
  will-change: transform;
}

.zf-cover {
  width: 100%;
  height: 100%;
  position: relative;
  padding: 24rpx;
  color: #fff;
}

.zf-pill {
  position: absolute;
  top: 20rpx;
  left: 20rpx;
  padding: 6rpx 16rpx;
  border-radius: var(--m2-r-chip);
  background: rgba(255, 255, 255, 0.16);
  color: rgba(255, 255, 255, 0.95);
  font-size: 20rpx;
  line-height: 28rpx;
}

.zf-scrim {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 55%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.32), rgba(0, 0, 0, 0));
}

.zf-title {
  position: absolute;
  left: 24rpx;
  right: 24rpx;
  bottom: 24rpx;
  font-size: 30rpx;
  line-height: 42rpx;
  font-weight: 600;
}
</style>
