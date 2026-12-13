/**
 * 本地存储统一封装（uni-storage）
 * 所有 key 统一加 m2_ 前缀，避免与其他实验/项目冲突。
 */
export const KEYS = Object.freeze({
  favorites: 'm2_favorites_v1',
  searchHistory: 'm2_search_history_v1',
  profile: 'm2_profile_v1',
  feedback: 'm2_feedback_v1',
  seed: 'm2_rec_seed',
  zoomSrc: 'm2_zoom_src'
})

/** 读取存储；空字符串 / null / undefined 视为缺失 */
export function get(key, fallback = null) {
  try {
    const value = uni.getStorageSync(key)
    if (value === '' || value === null || value === undefined) return fallback
    return value
  } catch (err) {
    console.warn('[storage] read failed', key, err)
    return fallback
  }
}

/** 写入存储，返回是否成功（本地写满时可能抛错） */
export function set(key, value) {
  try {
    uni.setStorageSync(key, value)
    return true
  } catch (err) {
    console.error('[storage] write failed', key, err)
    return false
  }
}

export function remove(key) {
  try {
    uni.removeStorageSync(key)
  } catch (err) {
    console.warn('[storage] remove failed', key, err)
  }
}

/* ---------------- 收藏 ---------------- */

export function getFavorites() {
  const list = get(KEYS.favorites, [])
  return Array.isArray(list) ? list : []
}

export function saveFavorites(list) {
  return set(KEYS.favorites, Array.isArray(list) ? list : [])
}

export function isFavorite(id) {
  return getFavorites().some((item) => Number(item.id) === Number(id))
}

/** 收藏 / 取消收藏，返回操作后是否处于收藏态 */
export function toggleFavorite(content) {
  if (!content || content.id === undefined) return false
  const list = getFavorites()
  const index = list.findIndex((item) => Number(item.id) === Number(content.id))
  if (index >= 0) {
    list.splice(index, 1)
    saveFavorites(list)
    return false
  }
  list.push({
    id: Number(content.id),
    title: content.title,
    colorKey: content.colorKey,
    ratio: content.ratio,
    tags: Array.isArray(content.tags) ? content.tags.slice() : [],
    authorName: content.authorName,
    likeCount: content.likeCount,
    savedAt: Date.now()
  })
  saveFavorites(list)
  return true
}

export function removeFavorite(id) {
  const next = getFavorites().filter((item) => Number(item.id) !== Number(id))
  saveFavorites(next)
  return next
}

/* ---------------- 不感兴趣反馈 ---------------- */

export function getFeedback() {
  const list = get(KEYS.feedback, [])
  if (!Array.isArray(list)) return []
  return list.map((id) => Number(id)).filter((id) => Number.isFinite(id))
}

/** 写入反馈 id（去重），返回最新反馈数组 */
export function addFeedback(id) {
  const value = Number(id)
  const list = getFeedback()
  if (!Number.isFinite(value)) return list
  if (!list.includes(value)) {
    list.push(value)
    set(KEYS.feedback, list)
  }
  return list
}

/* ---------------- 搜索历史 ---------------- */

export function getSearchHistory() {
  const list = get(KEYS.searchHistory, [])
  if (!Array.isArray(list)) return []
  return list.filter((item) => typeof item === 'string' && item)
}

export function addSearchHistory(term) {
  const text = String(term || '').trim()
  if (!text) return getSearchHistory()
  const list = getSearchHistory().filter((item) => item !== text)
  list.unshift(text)
  const next = list.slice(0, 8)
  set(KEYS.searchHistory, next)
  return next
}

export function clearSearchHistory() {
  remove(KEYS.searchHistory)
}

/* ---------------- 本地登录态 ---------------- */

export function getProfile() {
  const profile = get(KEYS.profile, null)
  if (!profile || typeof profile !== 'object' || !profile.nickname) return null
  return profile
}

export function saveProfile(nickname) {
  const name = String(nickname || '').trim()
  if (!name) return false
  return set(KEYS.profile, { nickname: name, loggedAt: Date.now() })
}

export function clearProfile() {
  remove(KEYS.profile)
}

/* ---------------- 推荐种子 ---------------- */

/** 确保 m2_rec_seed 存在，返回当前种子 */
export function ensureSeed() {
  const current = get(KEYS.seed, '')
  if (typeof current === 'string' && current) return current
  const seed = 'seed-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8)
  set(KEYS.seed, seed)
  return seed
}

/* ---------------- 缩放转场源矩形 ---------------- */

export function saveZoomSource(payload) {
  return set(KEYS.zoomSrc, payload)
}

/** 读取后立即清除，防止再次进入时误用旧矩形 */
export function takeZoomSource() {
  const value = get(KEYS.zoomSrc, null)
  remove(KEYS.zoomSrc)
  return value
}

/* ---------------- 清空缓存 ---------------- */

export function clearAllLocal() {
  Object.keys(KEYS).forEach((name) => remove(KEYS[name]))
}
