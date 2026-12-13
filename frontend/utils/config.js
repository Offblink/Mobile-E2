/**
 * 后端地址。
 * - 由 Spring Boot 托管 H5 时（端口 8090），同源走相对路径 /api；
 * - 用 HBuilderX 运行 H5 时（端口通常为 8080），指向本机 8090 的 Boot 服务。
 * 换到局域网真机时，把 host 换成电脑的局域网 IP（Boot 默认监听 0.0.0.0）。
 */
const isBrowser = typeof window !== 'undefined' && window.location
const host = isBrowser && window.location.hostname ? window.location.hostname : '127.0.0.1'
const port = isBrowser ? window.location.port : ''

export const API_BASE = port === '8090' ? '/api' : `http://${host}:8090/api`
