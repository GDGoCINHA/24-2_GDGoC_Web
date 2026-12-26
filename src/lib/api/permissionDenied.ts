import axios from 'axios'

import type { AuthorizedRequestConfig } from '@/lib/api/authorizedClient'
import { AuthorizedFetchError } from '@/lib/api/authorizedFetch'

/**
 * 서버가 **이 요청을** 권한 부족으로 거절했는가.
 *
 * `status === 403` 만 보면 안 된다. 리프레시 토큰이 만료돼도 서버는 403(INVALID_REFRESH_TOKEN)을
 * 주고 인터셉터가 그 에러를 그대로 던진다. 그건 로그인 만료다. 그래서 인증 클라이언트가
 * 자기 요청의 403 에만 남기는 표시를 함께 본다.
 */
export const isPermissionDenied = (error: unknown): boolean => {
  if (error instanceof AuthorizedFetchError) return error.status === 403
  if (!axios.isAxiosError(error)) return false

  const config = error.config as AuthorizedRequestConfig | undefined
  return error.response?.status === 403 && config?._permissionDenied === true
}
