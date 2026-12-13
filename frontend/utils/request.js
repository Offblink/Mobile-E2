/**
 * 网络请求统一封装（对接 Spring Boot /api）。
 * 统一处理 baseUrl、超时、HTTP 状态码、JSON 解析与网络失败。
 */
import { API_BASE } from '@/utils/config'

const TIMEOUT = 8000

// 全量内容只请求一次，页面切换复用；下拉刷新时清空
let contentsPromise = null

function getJson(path, timeout = TIMEOUT) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: API_BASE + path,
      method: 'GET',
      timeout,
      header: {
        Accept: 'application/json'
      },
      success: (res) => {
        if (!(res.statusCode >= 200 && res.statusCode < 300)) {
          reject(new Error(`接口错误 ${res.statusCode}`))
          return
        }
        let data = res.data
        try {
          if (typeof data === 'string') data = JSON.parse(data)
        } catch (err) {
          reject(new Error('内容解析失败'))
          return
        }
        if (!Array.isArray(data)) {
          reject(new Error('内容格式错误'))
          return
        }
        resolve(data)
      },
      fail: (err) => {
        reject(new Error(`无法连接后端（${(err && err.errMsg) || '网络异常'}）`))
      }
    })
  })
}

/** 全量内容 */
export function fetchContents(timeout = TIMEOUT) {
  if (!contentsPromise) {
    contentsPromise = getJson('/contents', timeout).catch((err) => {
      contentsPromise = null
      throw err
    })
  }
  return contentsPromise
}

/** 服务端搜索：标题 / 正文 / 标签 */
export function searchContents(keyword, timeout = TIMEOUT) {
  const query = String(keyword || '').trim()
  if (!query) return Promise.resolve([])
  return getJson(`/contents/search?q=${encodeURIComponent(query)}`, timeout)
}

/** 下拉刷新 / 错误重试时清空缓存 */
export function clearContentsCache() {
  contentsPromise = null
}

/** POST JSON；用于登录等非列表接口 */
function postJson(path, data, timeout = TIMEOUT) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: API_BASE + path,
      method: 'POST',
      timeout,
      header: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      data,
      success: (res) => {
        if (!(res.statusCode >= 200 && res.statusCode < 300)) {
          reject(new Error(`接口错误 ${res.statusCode}`))
          return
        }
        let body = res.data
        try {
          if (typeof body === 'string') body = JSON.parse(body)
        } catch (err) {
          reject(new Error('内容解析失败'))
          return
        }
        if (!body || typeof body !== 'object') {
          reject(new Error('内容格式错误'))
          return
        }
        resolve(body)
      },
      fail: (err) => {
        reject(new Error(`无法连接后端（${(err && err.errMsg) || '网络异常'}）`))
      }
    })
  })
}

/** 服务器账号：昵称登录 */
export function login(nickname) {
  return postJson('/login', { nickname: String(nickname || '').trim() })
}
