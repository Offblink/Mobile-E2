<template>
  <view class="m2-shell page-search">
    <view class="head">
      <view class="back" role="button" aria-label="返回" @click="goBack">
        <text class="back-icon">‹</text>
      </view>
      <view class="input-wrap">
        <SearchBar
          v-model="keyword"
          :autofocus="autofocus"
          placeholder="搜索标题或标签"
          @confirm="onConfirm"
          @clear="onClear"
        />
      </view>
      <text class="cancel" role="button" @click="goBack">取消</text>
    </view>

    <view v-if="mode === 'history'" class="history">
      <view class="history-head">
        <text class="history-title">搜索历史</text>
        <text v-if="history.length" class="history-clear" @click="clearHistory">清空</text>
      </view>
      <view v-if="history.length" class="chips">
        <text v-for="term in history" :key="term" class="chip" @click="useHistory(term)">
          {{ term }}
        </text>
      </view>
      <text v-else class="history-empty">还没有搜索记录</text>
    </view>

    <template v-else>
      <view class="result-head">
        <text class="result-count">找到 {{ results.length }} 条</text>
      </view>

      <view v-if="loading" class="loading">搜索中…</view>

      <StateView
        v-else-if="error"
        type="error"
        title="搜索失败"
        :desc="error"
        action-text="重试"
        @action="runSearch"
      />

      <StateView
        v-else-if="!results.length"
        type="empty"
        title="没有找到相关内容"
        desc="换个关键词试试"
      />

      <view v-else class="results">
        <MasonryFeed :items="items" :enable-mask="false" @card-tap="openDetail" />
      </view>

      <view v-if="!loading && !error && results.length" class="feed-foot">
        <text v-if="loadingMore" class="foot-text">加载中…</text>
        <text v-else-if="!hasMore" class="foot-text">已经到底啦</text>
      </view>
    </template>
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
import StateView from '@/components/StateView/StateView.vue'
import { searchContents } from '@/services/content'
import { addSearchHistory, clearSearchHistory, getSearchHistory } from '@/utils/storage'

const PAGE_SIZE = 10

const keyword = ref('')
const autofocus = ref(true)
const mode = ref('history')
const history = ref([])
const results = ref([])
const items = ref([])
const shownCount = ref(0)
const hasMore = ref(false)
const loading = ref(false)
const loadingMore = ref(false)
const error = ref('')

function syncItems() {
  items.value = results.value.slice(0, shownCount.value)
  hasMore.value = shownCount.value < results.value.length
}

function syncHistory() {
  history.value = getSearchHistory()
}

async function runSearch() {
  const q = keyword.value.trim()
  if (!q) return
  mode.value = 'results'
  loading.value = true
  error.value = ''
  try {
    results.value = await searchContents(q)
    shownCount.value = Math.min(PAGE_SIZE, results.value.length)
    syncItems()
  } catch (err) {
    console.error('[search] failed', err)
    error.value = '检查后端服务是否已启动，或稍后再试'
  } finally {
    loading.value = false
    uni.stopPullDownRefresh()
  }
}

function onConfirm() {
  const q = keyword.value.trim()
  if (!q) return
  addSearchHistory(q)
  syncHistory()
  runSearch()
}

function useHistory(term) {
  keyword.value = term
  addSearchHistory(term)
  syncHistory()
  runSearch()
}

function onClear() {
  keyword.value = ''
  mode.value = 'history'
  results.value = []
  items.value = []
  syncHistory()
}

function clearHistory() {
  uni.showModal({
    title: '清空搜索历史',
    content: '确定清空搜索历史？',
    confirmText: '清空',
    cancelText: '取消',
    success: (res) => {
      if (!res.confirm) return
      clearSearchHistory()
      syncHistory()
    }
  })
}

async function onLoadMore() {
  if (mode.value !== 'results' || loading.value || loadingMore.value || !hasMore.value) return
  loadingMore.value = true
  await new Promise((resolve) => setTimeout(resolve, 140))
  shownCount.value = Math.min(shownCount.value + PAGE_SIZE, results.value.length)
  syncItems()
  loadingMore.value = false
}

function openDetail(item) {
  uni.navigateTo({ url: `/pages/detail/detail?id=${item.id}` })
}

function goBack() {
  const pages = getCurrentPages()
  if (pages.length <= 1) {
    uni.reLaunch({ url: '/pages/index/index' })
    return
  }
  uni.navigateBack()
}

onReachBottom(onLoadMore)

onPullDownRefresh(async () => {
  if (mode.value === 'results' && keyword.value.trim()) {
    await runSearch()
  } else {
    uni.stopPullDownRefresh()
  }
})

onLoad((options) => {
  console.log('[lifecycle] search onLoad', options)
  syncHistory()
  const query = options && options.q ? String(options.q) : ''
  if (query) {
    keyword.value = query
    autofocus.value = false
    addSearchHistory(query)
    syncHistory()
    runSearch()
  }
})

onShow(() => {
  console.log('[lifecycle] search onShow')
})

onReady(() => {
  console.log('[lifecycle] search onReady')
})

onHide(() => {
  console.log('[lifecycle] search onHide')
})

onUnload(() => {
  console.log('[lifecycle] search onUnload')
})
</script>

<style scoped>
.page-search {
  padding-bottom: env(safe-area-inset-bottom);
}

.head {
  display: flex;
  align-items: center;
  padding: 16rpx 16rpx 16rpx 8rpx;
  padding-top: calc(16rpx + env(safe-area-inset-top));
}

.back {
  width: 72rpx;
  height: 88rpx;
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

.input-wrap {
  flex: 1;
  min-width: 0;
}

.cancel {
  padding: 0 8rpx 0 20rpx;
  font-size: 26rpx;
  line-height: 36rpx;
  color: var(--m2-ink-2);
  flex-shrink: 0;
}

.history {
  padding: 24rpx;
}

.history-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.history-title {
  font-size: 28rpx;
  line-height: 40rpx;
  font-weight: 600;
  color: var(--m2-ink);
}

.history-clear {
  font-size: 24rpx;
  line-height: 34rpx;
  color: var(--m2-muted);
  padding: 8rpx 0 8rpx 16rpx;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.chip {
  padding: 10rpx 24rpx;
  border-radius: var(--m2-r-chip);
  background: var(--m2-surface-2);
  color: var(--m2-ink-2);
  font-size: 24rpx;
  line-height: 34rpx;
}

.history-empty {
  display: block;
  padding: 32rpx 0;
  font-size: 24rpx;
  line-height: 34rpx;
  color: var(--m2-muted);
}

.result-head {
  padding: 8rpx 24rpx 20rpx;
}

.result-count {
  font-size: 24rpx;
  line-height: 34rpx;
  color: var(--m2-muted);
}

.loading {
  padding: 96rpx 0;
  text-align: center;
  font-size: 24rpx;
  color: var(--m2-muted);
}

.results {
  padding: 0 24rpx;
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

/* #ifdef MP-WEIXIN */
.head {
  padding-top: calc(var(--status-bar-height) + 88rpx + 16rpx);
}
/* #endif */
</style>
