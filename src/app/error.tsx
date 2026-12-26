'use client'

import { useEffect } from 'react'
import Link from 'next/link'

// components
import Forbidden from '@/app/forbidden'
import Unauthorized from '@/app/unauthorized'
import { DUSK_GHOST_BUTTON, DUSK_PRIMARY_BUTTON } from '@/components/ui/dusk/DuskForm'
import StatusFigure from '@/components/ui/dusk/StatusFigure'
import StatusScreen from '@/components/ui/dusk/StatusScreen'

interface ErrorProps {
  error: Error & {
    statusCode?: number
    status?: number
  }
  reset: () => void
}

export default function Error({ error, reset }: ErrorProps) {
  const errorCode = error?.statusCode || error?.status || 500

  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log(error || 'Unknown Error has occurred')
    }
  }, [error])

  const handleRetry = () => {
    reset()
    window.location.reload()
  }

  // Handle specific error codes
  if (errorCode === 401) {
    return <Unauthorized />
  }

  if (errorCode === 403) {
    return <Forbidden />
  }

  return (
    <StatusScreen
      code={errorCode}
      figure={<StatusFigure kind="error" />}
      title="페이지를 불러오지 못했습니다"
      description={
        <>
          <p>다시 시도해도 같은 화면이 나오면 Tech팀에 알려 주세요.</p>
          {/* 개발 환경에서만 표시 */}
          {process.env.NODE_ENV === 'development' && error?.message && (
            <p className="mt-4 max-h-40 overflow-auto rounded-xl border border-[rgba(196,88,74,0.4)] bg-[rgba(196,88,74,0.08)] px-4 py-3 font-mono text-[13px] text-signal-err wrap-anywhere">
              {error.message}
            </p>
          )}
        </>
      }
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
