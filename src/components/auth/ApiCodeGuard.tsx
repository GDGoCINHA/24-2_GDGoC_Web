'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useAuthenticatedApi } from '@/hooks/useAuthenticatedApi'
import { AuthorizedFetchProvider } from '@/context/AuthorizedFetchProvider'
import { isPermissionDenied } from '@/lib/api/permissionDenied'
import Loader from '@/components/ui/common/Loader'
import { DUSK_GHOST_BUTTON, DUSK_PRIMARY_BUTTON } from '@/components/ui/dusk/DuskForm'
import ForbiddenScreen from '@/components/ui/dusk/ForbiddenScreen'
import StatusFigure from '@/components/ui/dusk/StatusFigure'
import StatusScreen from '@/components/ui/dusk/StatusScreen'
import { toSafeInternalPath } from '@/utils/safeUrl'

type GuardState = 'checking' | 'allowed' | 'forbidden' | 'error' | 'login'

/**
 * 권한 확인 실패를 화면으로 나눈다.
 *
 * 로그인으로 보내는 것은 401·토큰 없음·토큰 갱신 실패뿐이다. 로그인 화면은 로그인된 사용자를
 * 곧바로 되돌려 보내므로, 그 밖의 실패까지 보내면 가드와 로그인 사이를 끝없이 오간다.
 */
const resolveFailure = (error: unknown, url: string): GuardState => {
  if (isPermissionDenied(error)) return 'forbidden'

  // 갱신 요청의 실패도 이리로 온다. 확인 요청 자신의 실패만 오류 화면으로 가른다.
  const isOwnRequest = axios.isAxiosError(error) && error.config?.url === url
  return isOwnRequest && error.response?.status !== 401 ? 'error' : 'login'
}

/**
 * ApiCodeGuard
 * - /auth/{role}?next=<...>&team=<...>(옵션) 호출해 200(또는 body.code=200)이면 통과
 * - 권한 부족이면 그 자리에 403 화면, 서버·네트워크 오류면 다시 시도 화면
 * - 로그인이 안 됐거나 만료됐으면 로그인(/login?next=...)으로 보냄
 *
 * props:
 *  - requiredRole: 'GUEST'|'MEMBER'|'CORE'|'LEAD'|'ORGANIZER'|'ADMIN'
 *  - requiredTeam?: 'HR'|'BD'|'TECH'|'PR_DESIGN' (옵션, 주어질 때만 쿼리에 포함)
 *  - nextOverride?: string
 *  - children: ReactNode
 */
export default function ApiCodeGuard({ requiredRole, requiredTeam = '', nextOverride, children }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { apiClient, authorizedFetch } = useAuthenticatedApi()

  const [state, setState] = useState<GuardState>('checking')
  const [attempt, setAttempt] = useState(0)

  // next URL 계산 (override > 현재 경로)
  const nextUrl = useMemo(() => {
    if (nextOverride) return encodeURIComponent(toSafeInternalPath(nextOverride))
    const q = searchParams?.toString()
    return encodeURIComponent(`${pathname}${q ? `?${q}` : ''}`)
  }, [nextOverride, pathname, searchParams])

  const cancelledRef = useRef(false)

  useEffect(() => {
    if (!requiredRole) {
      // 역할이 없으면 바로 차단
      router.replace(`/login?next=${nextUrl}`)
      return
    }

    cancelledRef.current = false

    const verify = async () => {
      const url = `/auth/${requiredRole}`
      let result: GuardState

      try {
        // ✅ 권한 체크: /auth/{role}?next=... (&team=... 은 전달된 경우에만)
        const params: { next: string; team?: string } = { next: decodeURIComponent(nextUrl) }
        if (requiredTeam) params.team = requiredTeam

        const res = await apiClient.get(url, { params })

        const okHttp = res?.status === 200 || res?.status === 204
        const okBody = (res?.data?.code ?? 200) === 200
        result = okHttp && okBody ? 'allowed' : 'error'
      } catch (error) {
        result = resolveFailure(error, url)
      }

      if (cancelledRef.current) return
      setState(result)
      if (result === 'login') router.replace(`/login?next=${nextUrl}`)
    }

    void verify()

    return () => {
      cancelledRef.current = true
    }
  }, [apiClient, requiredRole, requiredTeam, nextUrl, router, attempt])

  const handleRetry = () => {
    setState('checking')
    setAttempt((prev) => prev + 1)
  }

  if (state === 'checking') return <Loader isLoading />
  if (state === 'forbidden') return <ForbiddenScreen />
  if (state === 'error') {
    return (
      <StatusScreen
        figure={<StatusFigure kind="error" />}
        title="권한을 확인하지 못했습니다"
        description="서버에 연결하지 못했습니다. 잠시 후 다시 시도해 주세요."
        actions={
          <>
            <button type="button" onClick={handleRetry} className={DUSK_PRIMARY_BUTTON}>
              다시 시도
            </button>
            <Link href="/" className={DUSK_GHOST_BUTTON}>
              홈으로 이동
            </Link>
          </>
        }
      />
    )
  }
  if (state !== 'allowed') return null
  return <AuthorizedFetchProvider fetcher={authorizedFetch}>{children}</AuthorizedFetchProvider>
}
