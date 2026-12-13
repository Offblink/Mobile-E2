<template>
  <view class="m2-shell page-detail">
    <view class="topbar">
      <view class="topbar-inner">
        <view class="back" role="button" aria-label="返回" @click="goBack">
          <text class="back-icon">‹</text>
        </view>
        <text class="topbar-title">详情</text>
        <view class="fav-mini" role="button" aria-label="收藏" @click="toggleFavorite">
          <text :class="{ active: isFav }">{{ isFav ? '♥' : '♡' }}</text>
        </view>
      </view>
    </view>

    <view v-if="loadingPage" class="loading">加载中…</view>

    <StateView
      v-else-if="loadError"
      type="error"
      title="内容走丢了"
      :desc="loadError"
      action-text="重新加载"
      @action="bootstrap(true)"
    />

    <StateView
      v-else-if="notFound"
      type="notfound"
      title="内容不存在"
      desc="这条内容可能已被移除。"
      action-text="回首页"
      @action="goHome"
    />

    <template v-else-if="content">
      <view class="hero-wrap">
        <view
          id="detail-hero"
          class="hero"
          :class="{ 'is-hidden': !heroReady }"
          :style="{ background: heroBackground }"
        >
          <view class="hero-pill">{{ content.tags[0] }}</view>
          <view class="hero-main">
            <text class="hero-title">{{ content.title }}</text>
            <view class="hero-meta">
              <view class="dot" :style="{ background: heroDot }" />
              <text class="hero-meta-text">{{ content.authorName }} · {{ daysLabel }}</text>
            </view>
          </view>
        </view>
      </view>

      <view class="body" :class="{ 'is-hidden': !heroReady }">
        <text v-for="(para, index) in paragraphs" :key="index" class="para">{{ para }}</text>

        <view class="tags">
          <text v-for="tag in content.tags" :key="tag" class="tag">#{{ tag }}</text>
        </view>

        <view v-if="relatedItems.length" class="related">
          <text class="related-title">相关推荐</text>
          <view
            v-for="(item, index) in relatedItems"
            :key="item.id"
            class="related-row"
            :class="{ 'no-border': index === 0 }"
            @click="openRelated(item)"
          >
            <view class="related-color" :style="{ background: colorOf(item.colorKey).from }" />
            <view class="related-info">
              <text class="related-name">{{ item.title }}</text>
              <text class="related-tag">{{ item.tags[0] }} · {{ item.authorName }}</text>
            </view>
            <text class="related-arrow">›</text>
          </view>
        </view>
      </view>

      <view class="actionbar">
        <view class="actionbar-inner">
          <button
            class="m2-btn collect"
            :class="isFav ? 'm2-btn-primary' : 'm2-btn-ghost'"
            @click="toggleFavorite"
          >
            {{ isFav ? '已收藏' : '收藏' }}
          </button>
          <button class="m2-btn m2-btn-ghost not-interested" @click="notInterested">
            不感兴趣
          </button>
        </view>
      </view>

      <view class="action-spacer" />
    </template>

    <ZoomFlight
      :visible="flightVisible"
      :from="flightFrom"
      :to="flightTo"
      :duration="flightDuration"
      :color-key="content ? content.colorKey : 'INK'"
      :category="content && content.tags ? content.tags[0] : ''"
      :title="content ? content.title : ''"
      @done="onFlightDone"
    />
  </view>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import { onHide, onLoad, onReady, onShow, onUnload } from '@dcloudio/uni-app'
import StateView from '@/components/StateView/StateView.vue'
import ZoomFlight from '@/components/ZoomFlight/ZoomFlight.vue'
import { findById, getContents, loadContents } from '@/services/content'
import { related } from '@/utils/recommend'
import { colorOf, coverBackground } from '@/utils/colors'
import { daysAgoLabel, splitBody } from '@/utils/format'
import { prefersReducedMotion } from '@/utils/motion'
import {
  addFeedback,
  ensureSeed,
  getFeedback,
  isFavorite,
  takeZoomSource,
  toggleFavorite as toggleFavoriteStorage
} from '@/utils/storage'


const currentId = ref(0)
const zoomIn = ref(false)
const loadingPage = ref(true)
const loadError = ref('')
const notFound = ref(false)
const content = ref(null)
const relatedItems = ref([])
const isFav = ref(false)
const heroReady = ref(false)

const zoomSrc = ref(null)
const flightVisible = ref(false)
const flightFrom = ref(null)
const flightTo = ref(null)
const flightDuration = ref(280)
const flightMode = ref('in')
const busy = ref(false)

const paragraphs = computed(() => splitBody(content.value ? content.value.body : ''))
const daysLabel = computed(() =>
  content.value ? daysAgoLabel(content.value.publishedDaysAgo) : ''
)
const heroBackground = computed(() =>
  coverBackground(content.value ? content.value.colorKey : 'INK')
)
const heroDot = computed(() => 'rgba(255,255,255,0.72)')

/* ---------------- 加载 ---------------- */

async function bootstrap(force = false) {
  loadingPage.value = true
  loadError.value = ''
  notFound.value = false
  try {
    await loadContents(force)
    const item = findById(currentId.value)
    if (!item) {
      notFound.value = true
      loadingPage.value = false
      return
    }
    content.value = item
    isFav.value = isFavorite(item.id)
    relatedItems.value = related(
      item.id,
      getContents(),
      getFeedback(),
      ensureSeed(),
      3
    )
    loadingPage.value = false
    await nextTick()
    startEnter()
  } catch (err) {
    console.error('[detail] load failed', err)
    loadError.value = '检查 mock 数据是否完整，或稍后再试'
    loadingPage.value = false
  }
}

/* ---------------- 缩放转场 ---------------- */

function measure(selector) {
  return new Promise((resolve) => {
    uni
      .createSelectorQuery()
      .select(selector)
      .boundingClientRect((rect) => {
        if (!rect || !rect.width || !rect.height) {
          resolve(null)
          return
        }
        resolve({ x: rect.left, y: rect.top, w: rect.width, h: rect.height })
      })
      .exec()
  })
}

async function startEnter() {
  if (!zoomIn.value || !zoomSrc.value || prefersReducedMotion()) {
    heroReady.value = true
    return
  }
  busy.value = true
  const hero = await measure('#detail-hero')
  if (!hero) {
    heroReady.value = true
    busy.value = false
    return
  }
  flightMode.value = 'in'
  flightDuration.value = 280
  flightFrom.value = zoomSrc.value
  flightTo.value = hero
  flightVisible.value = true
}

function onFlightDone() {
  if (flightMode.value === 'out') {
    flightVisible.value = false
    leavePage()
    return
  }
  flightVisible.value = false
  heroReady.value = true
  busy.value = false
}

function leavePage() {
  const pages = getCurrentPages()
  if (pages.length <= 1) {
    uni.reLaunch({ url: '/pages/index/index' })
    return
  }
  uni.navigateBack()
}

async function goBack() {
  if (busy.value) return
  if (!zoomIn.value || !zoomSrc.value || prefersReducedMotion()) {
    leavePage()
    return
  }

  // 详情页滚过时 hero 已离开视口，直接出栈，避免飞行层从屏外飞入
  const hero = await measure('#detail-hero')
  if (!hero) {
    leavePage()
    return
  }
  const viewportHeight =
    typeof window !== 'undefined' ? window.innerHeight : hero.y + hero.h
  if (hero.y > viewportHeight || hero.y + hero.h < 0) {
    leavePage()
    return
  }

  busy.value = true
  flightMode.value = 'out'
  flightDuration.value = 240
  flightFrom.value = hero
  flightTo.value = zoomSrc.value
  flightVisible.value = true
}

/* ---------------- 收藏 ---------------- */

function notifyFavorite(favorited) {
  const pages = getCurrentPages()
  const page = pages[pages.length - 1]
  try {
    const channel = page && page.getOpenerEventChannel ? page.getOpenerEventChannel() : null
    if (channel) {
      channel.emit('favorite-change', { id: content.value.id, favorited })
    }
  } catch (err) {
    console.warn('[detail] eventChannel emit failed', err)
  }
}

function toggleFavorite() {
  if (!content.value) return
  const favorited = toggleFavoriteStorage(content.value)
  isFav.value = favorited
  notifyFavorite(favorited)
  uni.showToast({ title: favorited ? '已收藏' : '已取消收藏', icon: 'none' })
}

/* ---------------- 不感兴趣 ---------------- */

function notInterested() {
  if (!content.value) return
  const tag = content.value.tags[0]
  uni.showModal({
    title: '不再推荐',
    content: `将减少「${tag}」相关内容`,
    confirmText: '不再推荐',
    cancelText: '取消',
    success: (res) => {
      if (!res.confirm) return
      addFeedback(content.value.id)
      const persisted = getFeedback()
      if (!persisted.includes(Number(content.value.id))) {
        uni.showToast({ title: '操作失败，请重试', icon: 'none' })
        return
      }
      uni.showToast({ title: `已减少「${tag}」类推荐`, icon: 'none' })
      setTimeout(() => {
        leavePage()
      }, 120)
    }
  })
}

/* ---------------- 路由 ---------------- */

function openRelated(item) {
  uni.navigateTo({ url: `/pages/detail/detail?id=${item.id}&zoom=0` })
}

function goHome() {
  uni.reLaunch({ url: '/pages/index/index' })
}

/* ---------------- 生命周期 ---------------- */

onLoad((options) => {
  console.log('[lifecycle] detail onLoad', options)
  currentId.value = Number(options && options.id)
  zoomIn.value = Boolean(options && options.zoom === '1')
  if (zoomIn.value) {
    const source = takeZoomSource()
    if (source && Number(source.id) === currentId.value) zoomSrc.value = source
  }
  bootstrap(false)
})

onShow(() => {
  console.log('[lifecycle] detail onShow')
  if (content.value) isFav.value = isFavorite(content.value.id)
})

onReady(() => {
  console.log('[lifecycle] detail onReady')
})

onHide(() => {
  console.log('[lifecycle] detail onHide')
})

onUnload(() => {
  console.log('[lifecycle] detail onUnload')
})
</script>

<style scoped>
.page-detail {
  padding-top: calc(88rpx + env(safe-area-inset-top));
  padding-bottom: 0;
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

.back,
.fav-mini {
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

.fav-mini text {
  font-size: 34rpx;
  line-height: 1;
  color: var(--m2-ink-2);
}

.fav-mini text.active {
  color: var(--m2-accent);
}

.loading {
  padding: 120rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: var(--m2-muted);
}

.hero-wrap {
  padding: 24rpx;
}

.hero {
  position: relative;
  width: 100%;
  aspect-ratio: 4 / 5;
  border-radius: var(--m2-r-card);
  overflow: hidden;
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #fff;
  transition: opacity 120ms var(--m2-damped);
}

.hero.is-hidden {
  opacity: 0;
}

.hero-pill {
  align-self: flex-start;
  padding: 6rpx 18rpx;
  border-radius: var(--m2-r-chip);
  background: rgba(255, 255, 255, 0.16);
  font-size: 20rpx;
  line-height: 28rpx;
}

.hero-main {
  margin-top: auto;
}

.hero-title {
  display: block;
  font-size: 44rpx;
  line-height: 60rpx;
  font-weight: 600;
  color: #fff;
}

.hero-meta {
  margin-top: 20rpx;
  display: flex;
  align-items: center;
}

.dot {
  width: 20rpx;
  height: 20rpx;
  border-radius: 50%;
  margin-right: 10rpx;
}

.hero-meta-text {
  font-size: 22rpx;
  line-height: 32rpx;
  color: rgba(255, 255, 255, 0.85);
}

.body {
  padding: 8rpx 24rpx 0;
  transition: opacity 120ms var(--m2-damped);
}

.body.is-hidden {
  opacity: 0;
}

.para {
  display: block;
  font-size: 28rpx;
  line-height: 48rpx;
  color: var(--m2-ink);
  margin-bottom: 24rpx;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  margin: 8rpx 0 32rpx;
}

.tag {
  margin-right: 16rpx;
  padding: 8rpx 20rpx;
  border-radius: var(--m2-r-chip);
  background: var(--m2-surface-2);
  color: var(--m2-ink-2);
  font-size: 24rpx;
  line-height: 32rpx;
}

.related {
  border-top: 1px solid var(--m2-line);
  padding-top: 24rpx;
}

.related-title {
  display: block;
  font-size: 30rpx;
  line-height: 42rpx;
  font-weight: 600;
  color: var(--m2-ink);
  margin-bottom: 8rpx;
}

.related-row {
  min-height: 128rpx;
  display: flex;
  align-items: center;
  border-top: 1px solid var(--m2-line);
  padding: 16rpx 0;
}

.related-row.no-border {
  border-top: none;
}

.related-color {
  width: 96rpx;
  height: 96rpx;
  border-radius: 16rpx;
  flex-shrink: 0;
}

.related-info {
  flex: 1;
  min-width: 0;
  margin-left: 20rpx;
  display: flex;
  flex-direction: column;
}

.related-name {
  font-size: 28rpx;
  line-height: 40rpx;
  color: var(--m2-ink);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.related-tag {
  margin-top: 6rpx;
  font-size: 20rpx;
  line-height: 30rpx;
  color: var(--m2-muted);
}

.related-arrow {
  margin-left: 12rpx;
  font-size: 36rpx;
  line-height: 1;
  color: var(--m2-muted);
}

.actionbar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 20;
  background: var(--m2-surface);
  border-top: 1px solid var(--m2-line);
  padding-bottom: env(safe-area-inset-bottom);
}

.actionbar-inner {
  max-width: 480px;
  margin: 0 auto;
  padding: 16rpx 24rpx;
  display: flex;
  align-items: center;
  gap: 16rpx;
}

.collect {
  flex: 1;
}

.not-interested {
  min-width: 200rpx;
  color: var(--m2-ink-2);
}

.action-spacer {
  height: calc(140rpx + env(safe-area-inset-bottom));
}
</style>
