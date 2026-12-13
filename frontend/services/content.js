/**
 * 内容服务层（SPEC §6.2）
 * 负责加载 mock 数据、内存缓存、分页与搜索；
 * 推荐 / 相关推荐 / 覆盖统计直接转出 utils/recommend.js 的实现。
 */
import { fetchContents, clearContentsCache } from '@/utils/request'
import { withPublishedAt } from '@/utils/format'

let contents = []
let loaded = false

/** 加载内容（force=true 时重新请求） */
export async function loadContents(force = false) {
  if (loaded && !force) return contents
  if (force) clearContentsCache()
  const raw = await fetchContents()
  contents = withPublishedAt(raw)
  loaded = true
  return contents
}

export function getContents() {
  return contents
}

export function isLoaded() {
  return loaded
}

export function findById(id) {
  return contents.find((item) => Number(item.id) === Number(id)) || null
}

/** 按页切片，返回 items 与 hasMore */
export function paginate(list, page, size = 10) {
  const safePage = Math.max(1, Number(page) || 1)
  const start = (safePage - 1) * size
  return {
    items: (list || []).slice(start, start + size),
    hasMore: start + size < (list || []).length
  }
}

/** 标题 / 正文 / 标签包含匹配（不区分大小写） */
export function search(list, keyword) {
  const key = String(keyword || '').trim().toLowerCase()
  if (!key) return []
  return (list || []).filter((item) => {
    const haystack = [item.title, item.body, ...(item.tags || [])].join(' ').toLowerCase()
    return haystack.includes(key)
  })
}
