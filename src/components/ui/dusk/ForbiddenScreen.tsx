'use client'

import type { ReactNode } from 'react'
import Link from 'next/link'

import { DUSK_GHOST_BUTTON, DUSK_PRIMARY_BUTTON } from '@/components/ui/dusk/DuskForm'
import StatusFigure from '@/components/ui/dusk/StatusFigure'
import StatusScreen from '@/components/ui/dusk/StatusScreen'
import { useGoBack } from '@/hooks/useGoBack'

interface ForbiddenScreenProps {
  description?: ReactNode
}

/** 권한이 없는 페이지에서 본문 대신 그리는 화면. 이동하지 않으므로 주소는 그대로 남는다. */
export default function ForbiddenScreen({
  description = '지금 계정으로는 이 페이지를 볼 수 없습니다.'
}: ForbiddenScreenProps) {
  const goBack = useGoBack()

  return (
    <StatusScreen
      code={403}
      figure={<StatusFigure kind="forbidden" />}
      title="접근 권한이 없습니다"
      description={description}
      actions={
        <>
          <button type="button" onClick={goBack} className={DUSK_PRIMARY_BUTTON}>
            이전 페이지로
          </button>
          <Link href="/" className={DUSK_GHOST_BUTTON}>
            홈으로 이동
          </Link>
        </>
      }
    />
  )
}
