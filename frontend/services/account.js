import { login } from '@/utils/request'

/** 昵称登录：由 Spring Boot 在 MySQL 中创建/复用 app_user，并返回 token */
export function loginToServer(nickname) {
  return login(nickname)
}
