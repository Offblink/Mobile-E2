/** 把 publishedDaysAgo 映射成真实时间戳，避免 JSON 日期过期 */
export function withPublishedAt(list) {
  const now = Date.now()
  return (Array.isArray(list) ? list : []).map((item) => ({
    ...item,
    id: Number(item.id),
    publishedAt: now - Number(item.publishedDaysAgo || 0) * 24 * 60 * 60 * 1000
  }))
}

export function daysAgoLabel(days) {
  const value = Number(days || 0)
  if (value <= 0) return '今天'
  return `${value} 天前`
}

/** 正文按段落拆分（数据里用 \n 分隔三段） */
export function splitBody(body) {
  return String(body || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function firstChar(name) {
  const text = String(name || '').trim()
  return text ? text.slice(0, 1) : '·'
}
