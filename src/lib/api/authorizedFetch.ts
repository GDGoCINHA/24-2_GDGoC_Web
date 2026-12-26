'use client'

import { ACCESS_TOKEN_KEY, readStoredString } from '@/lib/auth/storage'
import { isSameOrigin } from '@/utils/safeUrl'

export type AuthorizedFetcher = (
  input: RequestInfo | URL,
  init?: RequestInit
) => Promise<Response>

interface FetchContext {
  input: RequestInfo | URL
  init?: RequestInit
}

export interface AuthorizedFetchOptions {
  baseURL?: string
  clearAuth: () => void
  requestAccessTokenRefresh: () => Promise<void>
  onForbidden?: (response: Response, ctx: FetchContext) => void
  onUnauthorized?: (response: Response | unknown, ctx: FetchContext) => void
}

const isAbsoluteUrl = (value: string): boolean => /^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(value)

const resolveUrl = (
  input: RequestInfo | URL,
  baseURL?: string
): RequestInfo | URL => {
  if (!baseURL || typeof input !== 'string') {
    return input
  }
  if (isAbsoluteUrl(input) || input.startsWith('//')) {
    return input
  }
  const normalizedBase = baseURL.replace(/\/+$/, '')
  const normalizedPath = input.replace(/^\/+/, '')
  return `${normalizedBase}/${normalizedPath}`
}

const cloneInit = (init?: RequestInit): RequestInit & { headers: Headers } => {
  const headers = new Headers(init?.headers)
  return {
    ...init,
    headers
  }
}

/**
 * 요청 옵션을 만든다. API 서버(baseURL)와 같은 origin 일 때만 토큰·쿠키를 싣는다 —
 * 호출부가 실수로 외부 주소를 넘겨도 인증 정보가 제3자에게 가지 않게 하기 위해서다.
 */
const makeRequest = (
  input: RequestInfo | URL,
  init: RequestInit & { headers: Headers },
  includeAuth: boolean
): { target: RequestInfo | URL; options: RequestInit } => {
  const accessToken = includeAuth ? readStoredString(ACCESS_TOKEN_KEY) : null
  if (accessToken && !init.headers.has('Authorization')) {
    init.headers.set('Authorization', `Bearer ${accessToken}`)
  }

  return {
    target: input,
    options: {
      ...init,
      credentials: init.credentials ?? (includeAuth ? 'include' : 'same-origin')
    }
  }
}

/** 요청 자체가 거절됐을 때만 던진다. 토큰 갱신 실패는 갱신 요청의 에러가 그대로 나간다. */
export class AuthorizedFetchError extends Error {
  readonly status: number

  constructor(response: Response) {
    super(`Request failed with status ${response.status}`)
    this.name = 'AuthorizedFetchError'
    this.status = response.status
  }
}

export const createAuthorizedFetch = ({
  baseURL,
  clearAuth,
  requestAccessTokenRefresh,
  onForbidden,
  onUnauthorized
}: AuthorizedFetchOptions): AuthorizedFetcher => {
  return async (input, init) => {
    const resolvedInput = resolveUrl(input, baseURL)
    const context: FetchContext = { input, init }
    const includeAuth = isSameOrigin(resolvedInput, baseURL)

    const dispatch = async (): Promise<Response> => {
      const { target, options } = makeRequest(resolvedInput, cloneInit(init), includeAuth)
      return fetch(target, options)
    }

    let response = await dispatch()

    if (response.status === 401) {
      try {
        await requestAccessTokenRefresh()
        response = await dispatch()
      } catch (refreshError) {
        clearAuth()
        onUnauthorized?.(refreshError, context)
        throw refreshError
      }
    }

    if (response.status === 403) {
      onForbidden?.(response, context)
      throw new AuthorizedFetchError(response)
    }

    if (response.status === 401) {
      clearAuth()
      onUnauthorized?.(response, context)
      throw new AuthorizedFetchError(response)
    }

    return response
  }
}
