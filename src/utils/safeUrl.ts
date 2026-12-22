/**
 * URL 안전 판정을 한곳에 모은 모듈.
 *
 * 사용자가 조작할 수 있는 주소를 이동·링크·요청에 쓰기 전에는 반드시 여기 함수를 거친다.
 * 화면 코드에 `startsWith('/')` 같은 문자열 검사를 다시 쓰지 않는다 — 브라우저 URL 파서는
 * 역슬래시·탭·개행을 정규화하므로 접두사 검사를 통과한 값이 다른 origin 으로 해석될 수 있다.
 * 그래서 이 모듈은 항상 `URL` 로 실제로 파싱한 결과(origin·protocol)로 판정한다.
 */

/**
 * 정적 export 의 빌드(prerender) 중에는 window 가 없다.
 * 그때 상대 경로를 해석할 기준으로만 쓰는, 실제로는 존재하지 않는 origin.
 */
const PRERENDER_ORIGIN = 'http://prerender.invalid'

const currentOrigin = (): string =>
  typeof window === 'undefined' ? PRERENDER_ORIGIN : window.location.origin

const tryDecode = (value: string): string => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}

/**
 * 로그인 후 돌아갈 곳처럼 "우리 사이트 안" 이어야 하는 경로를 고른다.
 *
 * - 현재 origin 기준으로 해석한 결과가 같은 origin 이면 `pathname + search + hash` 를 돌려준다.
 * - 다른 origin 이거나 해석할 수 없으면 `fallback` 을 돌려준다.
 *
 * 기존 호출부가 쿼리값을 한 번 더 디코딩해 쓰던 동작은 유지한다. 판정은 디코딩한 값으로 하므로
 * 인코딩으로 검사를 우회할 수 없다.
 */
export const toSafeInternalPath = (raw: string | null | undefined, fallback = '/'): string => {
  if (typeof raw !== 'string') return fallback
  const candidate = tryDecode(raw).trim()
  if (!candidate) return fallback

  const origin = currentOrigin()
  try {
    const url = new URL(candidate, origin)
    if (url.origin !== origin) return fallback
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return fallback
  }
}
