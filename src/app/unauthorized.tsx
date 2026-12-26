// this is experimental page for nextjs
'use client'

import { useMemo } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

import { DUSK_GHOST_BUTTON, DUSK_PRIMARY_BUTTON } from '@/components/ui/dusk/DuskForm'
import StatusFigure from '@/components/ui/dusk/StatusFigure'
import StatusScreen from '@/components/ui/dusk/StatusScreen'
import { toSafeInternalPath } from '@/utils/safeUrl'

export default function Unauthorized() {
  const searchParams = useSearchParams()
  const nextTarget = useMemo(() => toSafeInternalPath(searchParams?.get('next')), [searchParams])

  return (
    <StatusScreen
      code={401}
      figure={<StatusFigure kind="unauthorized" />}
      title="로그인이 필요합니다"
      description="로그인하면 이 페이지를 볼 수 있습니다."
      actions={
        <>
          <Link
            href={`/login?next=${encodeURIComponent(nextTarget)}`}
            className={DUSK_PRIMARY_BUTTON}
          >
            로그인하기
          </Link>
          <Link href="/" className={DUSK_GHOST_BUTTON}>
            홈으로 이동
          </Link>
        </>
      }
    />
  )
}
