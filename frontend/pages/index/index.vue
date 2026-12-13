<template>
  <view class="m2-shell m2-shell--tab page-index">
    <view class="head">
      <view class="head-row">
        <text class="h1">发现</text>
        <text class="sub">为你推荐</text>
      </view>
      <SearchBar readonly placeholder="搜索标题或标签" @open="goSearch" />
    </view>

    <view class="feed">
      <view v-if="loading" class="skeleton-grid">
        <view class="skel-col">
          <SkeletonCard v-for="(ratio, index) in skelLeft" :key="'sl' + index" :ratio="ratio" />
        </view>
        <view class="skel-col">
          <SkeletonCard v-for="(ratio, index) in skelRight" :key="'sr' + index" :ratio="ratio" />
        </view>
      </view>

      <StateView
        v-else-if="error"
        type="error"
        title="内容走丢了"
        :desc="error"
        action-text="重新加载"
        @action="load(true)"
      />

      <StateView
        v-else-if="!items.length"
        type="empty"
        title="暂时没有更多内容"
        desc="全部内容都已被你减少推荐，可以恢复一次看看。"
        action-text="恢复推荐"
        @action="restoreFeed"
      />

      <MasonryFeed
        v-else
        :items="items"
        @card-tap="openDetail"
        @card-confirm="onNotInterested"
      />
    </view>

    <view v-if="!loading && !error && items.length" class="feed-foot">
      <text v-if="loadingMore" class="foot-text">加载中…</text>
      <text v-else-if="!hasMore" class="foot-text">已经到底啦</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import {
  onHide,
  onLoad,
  onPullDownRefresh,
  onReachBottom,
  onReady,
  onShow,
  onUnload
} from '@dcloudio/uni-app'
import MasonryFeed from '@/components/MasonryFeed/MasonryFeed.vue'
import SearchBar from '@/components/SearchBar/SearchBar.vue'
import SkeletonCard from '@/components/SkeletonCard/SkeletonCard.vue'
import StateView from '@/components/StateView/StateView.vue'
import { loadContents, getContents } from '@/services/content'
import { rank } from '@/utils/recommend'
import {
  KEYS,
  addFeedback,
  ensureSeed,
  getFavorites,
  getFeedback,
  remove,
  saveZoomSource
} from '@/utils/storage'

const PAGE_SIZE = 10

const skelLeft = ['PORTRAIT', 'SQUARE', 'TALL']
const skelRight = ['SQUARE', 'TALL', 'PORTRAIT']

const loading = ref(true)
const loadingMore = ref(false)
const error = ref('')
const items = ref([])
const ranked = ref([])
const shownCount = ref(0)
const hasMore = ref(false)
const feedbackIds = ref([])
const seed = ref('')
const favoriteIds = ref([])

/* ---------------- 数据 ---------------- */

function syncVisible() {
  items.value = ranked.value.slice(0, shownCount.value)
  hasMore.value = shownCount.value < ranked.value.length
}

function applyRank(contents, feedback, currentSeed) {
  ranked.value = rank(contents, feedback, currentSeed)
  syncVisible()
}

async function load(force = false) {
  loading.value = true
  error.value = ''
  try {
    const contents = await loadContents(force)
    feedbackIds.value = getFeedback()
    seed.value = ensureSeed()
    applyRank(contents, feedbackIds.value, seed.value)
    shownCount.value = Math.min(PAGE_SIZE, ranked.value.length)
    syncVisible()
    favoriteIds.value = getFavorites().map((item) => Number(item.id))
  } catch (err) {
    console.error('[index] load failed', err)
    error.value = '检查 mock 数据是否完整，或稍后再试'
  } finally {
    loading.value = false
  }
}

/* ---------------- 分页 ---------------- */

async function onLoadMore() {
  if (loading.value || loadingMore.value || !hasMore.value) return
  loadingMore.value = true
  // 本地数据立即返回，留一帧展示「加载中…」
  await new Promise((resolve) => setTimeout(resolve, 140))
  shownCount.value = Math.min(shownCount.value + PAGE_SIZE, ranked.value.length)
  syncVisible()
  loadingMore.value = false
}

onReachBottom(onLoadMore)

onPullDownRefresh(async () => {
  await load(true)
  uni.stopPullDownRefresh()
})

/* ---------------- 反馈 ---------------- */

function onNotInterested(item) {
  addFeedback(item.id)
  const persisted = getFeedback()
  if (!persisted.includes(Number(item.id))) {
    // 本地写失败：清空遮罩状态，重新加载卡片
    uni.showToast({ title: '操作失败，请重试', icon: 'none' })
    load(false)
    return
  }

  feedbackIds.value = persisted
  // 卡片先播放 200ms 退出，再真正移除
  setTimeout(() => {
    ranked.value = ranked.value.filter((content) => Number(content.id) !== Number(item.id))
    if (shownCount.value > ranked.value.length) shownCount.value = ranked.value.length
    syncVisible()
    uni.showToast({ title: `已减少「${item.tags[0]}」类推荐`, icon: 'none' })
  }, 200)
}

function restoreFeed() {
  uni.showModal({
    title: '恢复推荐',
    content: '将清空「不再推荐」的记录，恢复全部内容。确定？',
    confirmText: '恢复',
    cancelText: '取消',
    success: (res) => {
      if (!res.confirm) return
      remove(KEYS.feedback)
      feedbackIds.value = []
      load(false)
    }
  })
}

/* ---------------- 路由与转场 ---------------- */

function goSearch() {
  uni.navigateTo({ url: '/pages/search/search' })
}

function onFavoriteChange() {
  favoriteIds.value = getFavorites().map((item) => Number(item.id))
}

function openDetail(item) {
  const query = uni.createSelectorQuery()
  query
    .select('#card-' + item.id)
    .boundingClientRect((rect) => {
      if (rect && rect.width) {
        saveZoomSource({
          id: Number(item.id),
          x: rect.left,
          y: rect.top,
          w: rect.width,
          h: rect.height,
          colorKey: item.colorKey,
          ratio: item.ratio,
          category: (item.tags && item.tags[0]) || '',
          title: item.title
        })
      }
      uni.navigateTo({
        url: `/pages/detail/detail?id=${item.id}&zoom=1`,
        events: { 'favorite-change': onFavoriteChange }
      })
    })
    .exec()
}

/* ---------------- 生命周期 ---------------- */

onLoad((options) => {
  console.log('[lifecycle] index onLoad', options)
  load(false)
})

onShow(() => {
  console.log('[lifecycle] index onShow')
  if (loading.value) return
  favoriteIds.value = getFavorites().map((item) => Number(item.id))
  // 从详情页返回时，详情页可能写入了新的反馈
  const current = getFeedback()
  const changed =
    current.length !== feedbackIds.value.length ||
    current.some((id) => !feedbackIds.value.includes(id))
  if (changed && getContents().length) {
    feedbackIds.value = current
    const currentSeed = seed.value || ensureSeed()
    seed.value = currentSeed
    applyRank(getContents(), current, currentSeed)
    shownCount.value = Math.min(shownCount.value, ranked.value.length)
    syncVisible()
  }
})

onReady(() => {
  console.log('[lifecycle] index onReady')
})

onHide(() => {
  console.log('[lifecycle] index onHide')
})

onUnload(() => {
  console.log('[lifecycle] index onUnload')
})
</script>

<style scoped>
.head {
  padding: 40rpx 24rpx 24rpx;
}

.head-row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 28rpx;
}

.h1 {
  font-size: 40rpx;
  line-height: 52rpx;
  font-weight: 600;
  color: var(--m2-ink);
}

.sub {
  font-size: 22rpx;
  line-height: 32rpx;
  color: var(--m2-muted);
}

.feed {
  padding: 0 24rpx;
}

.skeleton-grid {
  display: flex;
  align-items: flex-start;
  gap: 20rpx;
}

.skel-col {
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

.feed-foot {
  height: 108rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.foot-text {
  font-size: 24rpx;
  line-height: 34rpx;
  color: var(--m2-muted);
}
</style>
