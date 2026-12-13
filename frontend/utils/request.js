/**
 * 网络请求统一封装（SPEC §7.6）
 * 本项目没有后端：用 uni.request 读取 static/mock/contents.json，
 * 保留异步流程、超时与错误处理，和真实接口的用法保持一致。
 */
const DATA_URL = '/static/mock/contents.json'
const TIMEOUT = 8000

// 模块级 Promise 缓存：页面切换不重复请求
let contentsPromise = null

function requestOnce(timeout) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: DATA_URL,
      method: 'GET',
      timeout,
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
        reject(new Error((err && err.errMsg) || '网络异常'))
      }
    })
  })
}

/** 读取预置内容；失败后清空缓存，便于重试 */
export function fetchContents(timeout = TIMEOUT) {
  if (!contentsPromise) {
    contentsPromise = requestOnce(timeout).catch((err) => {
      contentsPromise = null
      throw err
    })
  }
  return contentsPromise
}

/** 下拉刷新 / 错误重试时清空缓存 */
export function clearContentsCache() {
  contentsPromise = null
}
