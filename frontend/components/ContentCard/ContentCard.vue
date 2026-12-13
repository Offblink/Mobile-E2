<template>
  <view
    class="m2-card m2-noselect"
    :class="{ 'is-pressed': pressed, 'is-removing': removing }"
    :id="'card-' + item.id"
    :aria-label="item.title + '，' + (item.tags && item.tags[0] ? item.tags[0] : '')"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchEnd"
    @mousedown="onMouseDown"
    @mousemove="onMouseMove"
    @mouseup="onMouseUp"
    @mouseleave="onMouseUp"
    @click="onClick"
    @contextmenu.prevent="noop"
  >
    <view class="cover" :style="coverStyle">
      <view class="pill">{{ primaryTag }}</view>
      <view class="scrim" />
      <view class="title-wrap">
        <text class="title">{{ item.title }}</text>
      </view>
    </view>

    <view class="foot">
      <view class="author">
        <view class="dot" :style="{ background: dot }" />
        <text class="author-name">{{ item.authorName }}</text>
      </view>
      <text class="likes">赞 {{ item.likeCount }}</text>
    </view>

    <NotInterestedMask
      v-if="masked"
      :tag="primaryTag"
      :loading="maskLoading"
      @mask-confirm="onConfirm"
      @mask-cancel="onCancel"
    />
  </view>
</template>

<script setup>
import { computed, onUnmounted, ref } from 'vue'
import { coverBackground, dotColor, ratioAspect } from '@/utils/colors'
import NotInterestedMask from '@/components/NotInterestedMask/NotInterestedMask.vue'

const HOLD_MS = 500
const SLOP = 10

const props = defineProps({
  item: { type: Object, required: true },
  enableMask: { type: Boolean, default: true }
})

const emit = defineEmits(['card-tap', 'card-longpress', 'card-confirm', 'card-cancel'])

const masked = ref(false)
const maskLoading = ref(false)
const pressed = ref(false)
const removing = ref(false)

let holdTimer = null
let startX = 0
let startY = 0
let holdFired = false
let usingTouch = false
let suppressUntil = 0

const primaryTag = computed(() => (props.item.tags && props.item.tags[0]) || '内容')
const dot = computed(() => dotColor(props.item.colorKey))
const coverStyle = computed(() => ({
  background: coverBackground(props.item.colorKey),
  aspectRatio: String(Math.round(ratioAspect(props.item.ratio) * 1000) / 1000)
}))

function pointOf(event) {
  const touch =
    (event.changedTouches && event.changedTouches[0]) ||
    (event.touches && event.touches[0])
  if (touch) return { x: touch.clientX, y: touch.clientY }
  return { x: event.clientX, y: event.clientY }
}

function clearHoldTimer() {
  if (holdTimer) {
    clearTimeout(holdTimer)
    holdTimer = null
  }
}

function startHold(event) {
  const point = pointOf(event)
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return
  startX = point.x
  startY = point.y
  holdFired = false
  clearHoldTimer()
  holdTimer = setTimeout(() => {
    holdTimer = null
    holdFired = true
    pressed.value = false
    if (props.enableMask) {
      masked.value = true
      maskLoading.value = false
    }
    // 收藏页用 longpress 打开 ActionSheet，首页用卡片内遮罩
    emit('card-longpress', props.item)
  }, HOLD_MS)
}

function onTouchStart(event) {
  usingTouch = true
  pressed.value = true
  startHold(event)
}

function onTouchMove(event) {
  if (masked.value) return
  const point = pointOf(event)
  if (Math.abs(point.x - startX) > SLOP || Math.abs(point.y - startY) > SLOP) {
    // 移动超过 10px 视为滚动，取消长按
    clearHoldTimer()
    pressed.value = false
  }
}

function onTouchEnd() {
  pressed.value = false
  clearHoldTimer()
  if (holdFired) suppressUntil = Date.now() + 800
  holdFired = false
  // 让后续 mouse 事件不与 touch 重复触发
  setTimeout(() => {
    usingTouch = false
  }, 400)
}

function onMouseDown(event) {
  if (usingTouch) return
  if (event.button !== undefined && event.button !== 0) return
  pressed.value = true
  startHold(event)
}

function onMouseMove(event) {
  if (usingTouch || !holdTimer) return
  const point = pointOf(event)
  if (Math.abs(point.x - startX) > SLOP || Math.abs(point.y - startY) > SLOP) {
    clearHoldTimer()
    pressed.value = false
  }
}

function onMouseUp() {
  if (usingTouch) return
  pressed.value = false
  clearHoldTimer()
  if (holdFired) suppressUntil = Date.now() + 800
  holdFired = false
}

function onClick() {
  if (Date.now() < suppressUntil) return
  if (masked.value) return
  emit('card-tap', props.item)
}

function onConfirm() {
  if (maskLoading.value) return
  maskLoading.value = true
  removing.value = true
  emit('card-confirm', props.item)
}

function onCancel() {
  if (maskLoading.value) return
  masked.value = false
  suppressUntil = Date.now() + 400
  emit('card-cancel', props.item)
}

function noop() {}

onUnmounted(clearHoldTimer)
</script>

<style scoped>
.m2-card {
  position: relative;
  width: 100%;
  border-radius: var(--m2-r-card);
  overflow: hidden;
  background: var(--m2-surface);
  transition: transform 120ms var(--m2-spatial);
}

.m2-card.is-pressed {
  transform: scale(0.985);
}

.m2-card.is-removing {
  opacity: 0;
  transform: scale(0.96);
  transition: opacity 200ms var(--m2-damped), transform 200ms var(--m2-spatial);
}

/* #ifdef H5 */
@media (hover: hover) {
  .m2-card:hover {
    transform: translateY(-2rpx);
  }
}
/* #endif */

.cover {
  position: relative;
  width: 100%;
  overflow: hidden;
}

.pill {
  position: absolute;
  top: 20rpx;
  left: 20rpx;
  z-index: 2;
  padding: 6rpx 16rpx;
  border-radius: var(--m2-r-chip);
  background: rgba(255, 255, 255, 0.16);
  color: rgba(255, 255, 255, 0.95);
  font-size: 20rpx;
  line-height: 28rpx;
  font-weight: 500;
}

.scrim {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 55%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.32), rgba(0, 0, 0, 0));
  pointer-events: none;
}

.title-wrap {
  position: absolute;
  left: 24rpx;
  right: 24rpx;
  bottom: 24rpx;
  z-index: 2;
}

.title {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  color: #fff;
  font-size: 30rpx;
  line-height: 42rpx;
  font-weight: 600;
  text-shadow: 0 1rpx 6rpx rgba(0, 0, 0, 0.18);
}

.foot {
  height: 72rpx;
  padding: 0 20rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--m2-surface);
  border-top: 1px solid var(--m2-line);
}

.author {
  display: flex;
  align-items: center;
  min-width: 0;
}

.dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  margin-right: 10rpx;
  flex-shrink: 0;
}

.author-name {
  font-size: 22rpx;
  line-height: 32rpx;
  color: var(--m2-ink-2);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.likes {
  font-size: 22rpx;
  line-height: 32rpx;
  color: var(--m2-muted);
  flex-shrink: 0;
  margin-left: 12rpx;
}
</style>
