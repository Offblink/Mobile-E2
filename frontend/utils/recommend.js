/**
 * 本地推荐算法（SPEC §4）
 * 分数 = 编辑热度 + 新鲜度 + 标签负反馈 + 稳定扰动
 * 不依赖服务端，同一浏览器内排序稳定。
 */
import { CATEGORIES } from '@/utils/colors'

/** FNV-1a 32 位哈希，用于生成稳定扰动 */
export function hash32(input) {
  const text = String(input)
  let hash = 2166136261
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

/** jitter ∈ [0, 6]，由种子与内容 id 决定 */
export function jitter(seed, id) {
  return (hash32(`${seed}:${id}`) & 0x7fffffff) % 7
}

/** 统计已反馈内容中各标签出现的次数 */
export function tagNegCounts(contents, feedbackIds) {
  const excluded = new Set((feedbackIds || []).map((id) => Number(id)))
  const counts = {}
  ;(contents || []).forEach((content) => {
    if (!excluded.has(Number(content.id))) return
    ;(content.tags || []).forEach((tag) => {
      counts[tag] = (counts[tag] || 0) + 1
    })
  })
  return counts
}

/** tagPenalty = 10 × Σ(-min(1, 0.25 × negCount)) */
export function tagPenalty(tags, negCounts) {
  let sum = 0
  ;(tags || []).forEach((tag) => {
    const count = negCounts[tag] || 0
    if (count > 0) sum += -Math.min(1, 0.25 * count)
  })
  return 10 * sum
}

/** 单条内容得分 */
export function scoreOf(content, negCounts, seed) {
  const freshness = Math.max(0, 28 - Number(content.publishedDaysAgo || 0))
  return (
    Number(content.baseScore || 0) +
    freshness +
    tagPenalty(content.tags, negCounts) +
    jitter(seed, content.id)
  )
}

/** 排序：排除已反馈内容，score DESC，id ASC */
export function rank(contents, feedbackIds, seed) {
  const excluded = new Set((feedbackIds || []).map((id) => Number(id)))
  const negCounts = tagNegCounts(contents, feedbackIds)
  return (contents || [])
    .filter((content) => !excluded.has(Number(content.id)))
    .map((content) => ({ ...content, score: scoreOf(content, negCounts, seed) }))
    .sort((a, b) => b.score - a.score || a.id - b.id)
}

/**
 * 相关推荐：优先共享至少一个标签；不足 2 条时用全局最高分补足。
 * 只用于详情页，不写回首页排序。
 */
export function related(currentId, contents, feedbackIds, seed, limit = 3) {
  const list = contents || []
  const current = list.find((item) => Number(item.id) === Number(currentId))
  if (!current) return []

  const excluded = new Set((feedbackIds || []).map((id) => Number(id)))
  const pool = list.filter(
    (item) => Number(item.id) !== Number(currentId) && !excluded.has(Number(item.id))
  )
  const currentTags = new Set(current.tags || [])
  const shared = pool.filter((item) => (item.tags || []).some((tag) => currentTags.has(tag)))

  let ranked = rank(shared, feedbackIds, seed)
  if (ranked.length < 2) {
    const sharedIds = new Set(shared.map((item) => Number(item.id)))
    const fill = rank(
      pool.filter((item) => !sharedIds.has(Number(item.id))),
      feedbackIds,
      seed
    )
    ranked = ranked.concat(fill)
  }
  return ranked.slice(0, limit)
}

/** 雷达图数据：8 个分类的可推荐数量（轴最大 4） */
export function coverage(contents, feedbackIds) {
  const excluded = new Set((feedbackIds || []).map((id) => Number(id)))
  const counts = {}
  CATEGORIES.forEach((category) => {
    counts[category] = 0
  })
  let total = 0
  ;(contents || []).forEach((content) => {
    if (excluded.has(Number(content.id))) return
    total += 1
    const category = Array.isArray(content.tags) ? content.tags[0] : ''
    if (category && counts[category] !== undefined) counts[category] += 1
  })
  return {
    counts,
    values: CATEGORIES.map((category) => counts[category]),
    total,
    covered: CATEGORIES.filter((category) => counts[category] > 0).length,
    max: 4
  }
}

/** 当前降权标签 Top 3（推荐说明用） */
export function penalizedTags(contents, feedbackIds) {
  const counts = tagNegCounts(contents, feedbackIds)
  return Object.keys(counts)
    .map((tag) => ({
      tag,
      count: counts[tag],
      penalty: -Math.min(1, 0.25 * counts[tag])
    }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag))
    .slice(0, 3)
}
