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

/**
 * 외부 링크로 열어도 되는 스킴. 허용 범위를 넓힐 때(예: `mailto:`)는 여기만 고친다.
 */
export const SAFE_EXTERNAL_PROTOCOLS: ReadonlySet<string> = new Set(['http:', 'https:'])

/**
 * 사용자가 입력했거나 서버가 돌려준 외부 주소를 `href`·`window.open` 에 넣기 전에 거른다.
 *
 * 절대 주소이면서 스킴이 {@link SAFE_EXTERNAL_PROTOCOLS} 에 있을 때만 정규화한 주소를 돌려주고,
 * 그 밖(스크립트 실행 스킴, 데이터 URL, 스킴 없는 문자열 등)은 `null` 이다.
 * React 18 은 위험한 스킴의 `href` 를 경고만 하고 그대로 렌더하므로 프론트가 막아야 한다.
 */
export const toSafeExternalUrl = (raw: unknown): string | null => {
  if (typeof raw !== 'string') return null
  const candidate = raw.trim()
  if (!candidate) return null

  try {
    const url = new URL(candidate)
    return SAFE_EXTERNAL_PROTOCOLS.has(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

/**
 * 외부 주소를 새 창으로 연다. 안전하지 않은 주소는 열지 않고 `false` 를 돌려준다.
 * 새 창이 이 페이지를 조작하지 못하도록 `noopener,noreferrer` 를 항상 붙인다.
 */
export const openExternalUrl = (raw: unknown): boolean => {
  const safeUrl = toSafeExternalUrl(raw)
  if (!safeUrl || typeof window === 'undefined') return false
  window.open(safeUrl, '_blank', 'noopener,noreferrer')
  return true
}

const toUrlString = (target: RequestInfo | URL): string | null => {
  if (typeof target === 'string') return target
  if (target instanceof URL) return target.href
  if (typeof Request !== 'undefined' && target instanceof Request) return target.url
  return null
}

/**
 * 요청 대상이 기준 주소와 같은 origin 인지 본다. 인증 토큰처럼 특정 서버에만 보내야 하는
 * 값을 붙이기 전에 쓴다. 상대 경로는 기준 주소에 붙여 해석하므로 같은 origin 으로 본다.
 * 기준을 주지 않으면 현재 페이지 origin 을 기준으로 한다. 해석할 수 없으면 안전하게 `false` 다.
 */
export const isSameOrigin = (target: RequestInfo | URL, base?: string): boolean => {
  const targetUrl = toUrlString(target)
  if (!targetUrl) return false

  try {
    const baseUrl = new URL(base || currentOrigin(), currentOrigin())
    return new URL(targetUrl, baseUrl).origin === baseUrl.origin
  } catch {
    return false
  }
}
