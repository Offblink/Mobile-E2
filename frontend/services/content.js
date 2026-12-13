/**
 * 内容服务层。
 * 全量内容来自 Spring Boot /api/contents，经 utils/request.js 统一封装；
 * 推荐、相关推荐、搜索结果的排序仍然在前端完成。
 */
import {
  clearContentsCache,
  fetchContents,
  searchContents as requestSearchContents
} from '@/utils/request'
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

/** 服务端搜索（标题 / 正文 / 标签） */
export function searchContents(keyword) {
  return requestSearchContents(keyword)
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
