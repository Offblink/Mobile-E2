<template>
  <view class="m2-shell m2-shell--tab page-mine">
    <view class="head">
      <text class="h1">我的</text>
    </view>

    <view class="profile" role="button" aria-label="登录" @click="openLogin">
      <view class="avatar" :class="{ logged: !!profile }">
        <text class="avatar-text">{{ profile ? firstChar(profile.nickname) : '+' }}</text>
      </view>
      <view class="profile-info">
        <text class="profile-name">{{ profile ? profile.nickname : '点击登录' }}</text>
        <text class="profile-meta">
          {{ profile ? '已登录 · 服务器账号' : '输入昵称后保存到服务器' }}
        </text>
      </view>
      <text v-if="!profile" class="profile-arrow">›</text>
    </view>

    <view class="stats">
      <view class="stat" role="button" @click="goFavorites">
        <text class="stat-num">{{ stats.favorites }}</text>
        <text class="stat-label">收藏</text>
      </view>
      <view class="stat-divider" />
      <view class="stat">
        <text class="stat-num">{{ stats.feedback }}</text>
        <text class="stat-label">已减少推荐</text>
      </view>
    </view>

    <view class="card radar-card">
      <view class="card-head">
        <text class="card-title">推荐覆盖</text>
        <text class="badge">{{ radar.covered }}/8 类</text>
      </view>
      <CoverageRadar
        ref="radarRef"
        :values="radar.values"
        :labels="categories"
        :max="4"
      />
      <text class="summary">覆盖 {{ radar.covered }}/8 类 · 可推荐 {{ radar.total }} 条</text>
      <text v-if="contentsError" class="note error-note">后端未连接，推荐覆盖暂不可用</text>
      <text v-else class="note">每类预置 4 条；长按「不再推荐」会改变这张图</text>
    </view>

    <view class="menu">
      <view class="menu-row" role="button" @click="explainOpen = !explainOpen">
        <text class="menu-label">推荐说明</text>
        <text class="chev">{{ explainOpen ? '⌄' : '›' }}</text>
      </view>

      <view v-if="explainOpen" class="explain">
        <text class="explain-line">排序 = 编辑热度 + 新鲜度 + 标签负反馈 + 稳定扰动。</text>
        <text class="explain-line">热度与新鲜度来自预置数据；「不再推荐」会让同类标签降权。</text>
        <text v-if="penalized.length" class="explain-line">
          当前降权标签：{{ penalizedText }}
        </text>
        <text v-else class="explain-line">当前还没有降权标签。</text>
      </view>

      <view class="menu-row" role="button" @click="clearCache">
        <text class="menu-label">清除本地缓存</text>
        <text class="chev">›</text>
      </view>

      <view class="menu-row" role="button" @click="about">
        <text class="menu-label">关于 Mobile-E2</text>
        <text class="chev">›</text>
      </view>

      <view class="menu-row" role="button" @click="labOpen = !labOpen">
        <text class="menu-label">实验信息</text>
        <text class="chev">{{ labOpen ? '⌄' : '›' }}</text>
      </view>

      <view v-if="labOpen" class="menu-row sub-row" role="button" @click="goRoutes">
        <text class="menu-label">路由演示（课程任务 2）</text>
        <text class="chev">›</text>
      </view>
    </view>

    <button v-if="profile" class="logout" @click="logout">退出登录</button>

    <view v-if="loginOpen" class="sheet-mask" @click="closeLogin">
      <view class="sheet" @click.stop>
        <text class="sheet-title">点击登录</text>
        <input
          v-model="nickname"
          class="sheet-input"
          type="text"
          :maxlength="12"
          placeholder="昵称（1~12 字）"
          placeholder-style="color:#756D60"
          confirm-type="done"
          @confirm="submitLogin"
        />
        <button
          class="m2-btn m2-btn-primary sheet-submit"
          :loading="saving"
          :disabled="!nickname.trim() || saving"
          @click="submitLogin"
        >
          进入
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, nextTick, ref } from 'vue'
import { onHide, onLoad, onReady, onShow, onUnload } from '@dcloudio/uni-app'
import CoverageRadar from '@/components/CoverageRadar/CoverageRadar.vue'
import { loadContents, getContents } from '@/services/content'
import { coverage, penalizedTags } from '@/utils/recommend'
import { loginToServer } from '@/services/account'
import { CATEGORIES } from '@/utils/colors'
import { firstChar } from '@/utils/format'
import {
  clearAllLocal,
  clearProfile,
  getFavorites,
  getFeedback,
  getProfile,
  saveProfile,
  set,
  KEYS
} from '@/utils/storage'

const categories = CATEGORIES

const radarRef = ref(null)
const contentsError = ref(false)
const profile = ref(null)
const stats = ref({ favorites: 0, feedback: 0 })
const radar = ref({ values: new Array(8).fill(0), covered: 0, total: 0 })
const penalized = ref([])

const explainOpen = ref(false)
const labOpen = ref(false)
const loginOpen = ref(false)
const nickname = ref('')
const saving = ref(false)

const penalizedText = computed(() =>
  penalized.value.map((item) => `${item.tag}（${item.count}）`).join('、')
)

function refresh() {
  profile.value = getProfile()
  stats.value = {
    favorites: getFavorites().length,
    feedback: getFeedback().length
  }
  const data = coverage(getContents(), getFeedback())
  radar.value = {
    values: data.values,
    covered: data.covered,
    total: data.total
  }
  penalized.value = penalizedTags(getContents(), getFeedback())
}

/* ---------------- 登录 ---------------- */

function openLogin() {
  if (profile.value) return
  nickname.value = ''
  loginOpen.value = true
}

function closeLogin() {
  loginOpen.value = false
}

async function submitLogin() {
  const name = nickname.value.trim()
  if (!name || saving.value) return
  saving.value = true
  try {
    // 昵称登录走 Spring Boot，账号写入 MySQL app_user
    const user = await loginToServer(name)
    if (!saveProfile(user)) {
      uni.showToast({ title: '保存失败，请重试', icon: 'none' })
      return
    }
    loginOpen.value = false
    refresh()
    uni.showToast({ title: `欢迎，${user.nickname}`, icon: 'none' })
  } catch (err) {
    console.error('[mine] login failed', err)
    uni.showToast({ title: '登录失败，请检查后端', icon: 'none' })
  } finally {
    saving.value = false
  }
}

function logout() {
  uni.showModal({
    title: '退出登录',
    content: '确定退出登录？',
    confirmText: '确定',
    cancelText: '取消',
    confirmColor: '#A33A2E',
    success: (res) => {
      if (!res.confirm) return
      clearProfile()
      profile.value = null
      refresh()
      uni.reLaunch({ url: '/pages/index/index' })
    }
  })
}

/* ---------------- 设置 ---------------- */

function clearCache() {
  uni.showModal({
    title: '清除本地缓存',
    content: '将清除收藏、搜索历史、登录态与反馈，确定？',
    confirmText: '确定',
    cancelText: '取消',
    confirmColor: '#A33A2E',
    success: (res) => {
      if (!res.confirm) return
      clearAllLocal()
      explainOpen.value = false
      labOpen.value = false
      refresh()
      uni.showToast({ title: '已清除', icon: 'none' })
    }
  })
}

function about() {
  uni.showModal({
    title: '关于 Mobile-E2',
    content: '版本 1.0.0\nH5 内容发现应用，数据与推荐全部在本地。',
    showCancel: false,
    confirmText: '知道了'
  })
}

function goFavorites() {
  // 记住入口，收藏页左上角返回时回到「我的」
  set(KEYS.favBack, 'mine')
  uni.switchTab({ url: '/pages/favorites/favorites' })
}

function goRoutes() {
  uni.navigateTo({ url: '/pages/lab/routes' })
}

/* ---------------- 生命周期 ---------------- */

onLoad(() => {
  console.log('[lifecycle] mine onLoad')
})

onShow(async () => {
  console.log('[lifecycle] mine onShow')
  try {
    await loadContents()
    contentsError.value = false
  } catch (err) {
    console.error('[mine] load contents failed', err)
    contentsError.value = true
  }
  refresh()
  nextTick(() => {
    setTimeout(() => {
      if (radarRef.value) radarRef.value.refresh()
    }, 0)
  })
})

onReady(() => {
  console.log('[lifecycle] mine onReady')
})

onHide(() => {
  console.log('[lifecycle] mine onHide')
})

onUnload(() => {
  console.log('[lifecycle] mine onUnload')
})
</script>

<style scoped>
.head {
  padding: 40rpx 24rpx 24rpx;
}

.h1 {
  font-size: 40rpx;
  line-height: 52rpx;
  font-weight: 600;
  color: var(--m2-ink);
}

.profile {
  margin: 0 24rpx;
  padding: 24rpx;
  display: flex;
  align-items: center;
  background: var(--m2-surface);
  border: 1px solid var(--m2-line);
  border-radius: var(--m2-r-card);
}

.avatar {
  width: 96rpx;
  height: 96rpx;
  border-radius: 50%;
  background: var(--m2-surface-2);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.avatar.logged {
  background: var(--m2-accent);
}

.avatar-text {
  font-size: 40rpx;
  line-height: 1;
  font-weight: 600;
  color: var(--m2-ink-2);
}

.avatar.logged .avatar-text {
  color: #fff;
}

.profile-info {
  flex: 1;
  min-width: 0;
  margin-left: 24rpx;
  display: flex;
  flex-direction: column;
}

.profile-name {
  font-size: 32rpx;
  line-height: 44rpx;
  font-weight: 600;
  color: var(--m2-ink);
}

.profile-meta {
  margin-top: 6rpx;
  font-size: 22rpx;
  line-height: 32rpx;
  color: var(--m2-muted);
}

.profile-arrow {
  font-size: 36rpx;
  line-height: 1;
  color: var(--m2-muted);
}

.stats {
  margin: 24rpx 24rpx 0;
  padding: 20rpx 0;
  display: flex;
  align-items: stretch;
  background: var(--m2-surface);
  border: 1px solid var(--m2-line);
  border-radius: var(--m2-r-card);
}

.stat {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.stat-num {
  font-size: 36rpx;
  line-height: 48rpx;
  font-weight: 600;
  color: var(--m2-ink);
}

.stat-label {
  margin-top: 4rpx;
  font-size: 22rpx;
  line-height: 32rpx;
  color: var(--m2-muted);
}

.stat-divider {
  width: 1px;
  background: var(--m2-line);
  margin: 8rpx 0;
}

.card {
  margin: 24rpx 24rpx 0;
  padding: 24rpx;
  background: var(--m2-surface);
  border: 1px solid var(--m2-line);
  border-radius: var(--m2-r-card);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  font-size: 28rpx;
  line-height: 40rpx;
  font-weight: 600;
  color: var(--m2-ink);
}

.badge {
  padding: 4rpx 16rpx;
  border-radius: var(--m2-r-chip);
  background: rgba(47, 107, 79, 0.1);
  color: var(--m2-accent);
  font-size: 22rpx;
  line-height: 32rpx;
  font-weight: 500;
}

.summary {
  display: block;
  text-align: center;
  font-size: 24rpx;
  line-height: 36rpx;
  color: var(--m2-ink);
}

.note {
  display: block;
  margin-top: 6rpx;
  text-align: center;
  font-size: 20rpx;
  line-height: 32rpx;
  color: var(--m2-muted);
}

.error-note {
  color: var(--m2-danger);
}

.menu {
  margin: 24rpx 24rpx 0;
  background: var(--m2-surface);
  border: 1px solid var(--m2-line);
  border-radius: var(--m2-r-card);
  overflow: hidden;
}

.menu-row {
  min-height: 96rpx;
  padding: 0 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.menu-row + .menu-row,
.explain + .menu-row {
  border-top: 1px solid var(--m2-line);
}

.menu-label {
  font-size: 28rpx;
  line-height: 40rpx;
  color: var(--m2-ink);
}

.chev {
  font-size: 30rpx;
  line-height: 1;
  color: var(--m2-muted);
}

.sub-row {
  padding-left: 36rpx;
  background: rgba(33, 28, 20, 0.02);
}

.explain {
  padding: 4rpx 24rpx 20rpx;
  border-top: 1px solid var(--m2-line);
  display: flex;
  flex-direction: column;
}

.explain-line {
  margin-top: 8rpx;
  font-size: 22rpx;
  line-height: 34rpx;
  color: var(--m2-ink-2);
}

.logout {
  margin: 32rpx 24rpx 0;
  height: 88rpx;
  border-radius: var(--m2-r-pill);
  background: var(--m2-surface);
  border: 1px solid var(--m2-line);
  color: var(--m2-danger);
  font-size: 28rpx;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sheet-mask {
  position: fixed;
  inset: 0;
  z-index: 80;
  background: var(--m2-scrim);
  display: flex;
  align-items: flex-end;
  justify-content: center;
}

.sheet {
  width: 100%;
  max-width: 480px;
  background: var(--m2-surface);
  border-radius: var(--m2-r-sheet) var(--m2-r-sheet) 0 0;
  padding: 32rpx 24rpx calc(32rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -8rpx 40rpx rgba(0, 0, 0, 0.12);
  display: flex;
  flex-direction: column;
}

.sheet-title {
  font-size: 24rpx;
  line-height: 34rpx;
  color: var(--m2-muted);
  text-align: center;
}

.sheet-input {
  margin-top: 24rpx;
  height: 88rpx;
  padding: 0 24rpx;
  border-radius: 20rpx;
  background: var(--m2-surface-2);
  border: 1px solid var(--m2-line);
  font-size: 28rpx;
  color: var(--m2-ink);
}

.sheet-submit {
  margin-top: 24rpx;
}
</style>
