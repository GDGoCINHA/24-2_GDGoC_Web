// this is experimental page for nextjs
'use client'

import Link from 'next/link'

import { DUSK_GHOST_BUTTON, DUSK_PRIMARY_BUTTON } from '@/components/ui/dusk/DuskForm'
import StatusFigure from '@/components/ui/dusk/StatusFigure'
import StatusScreen from '@/components/ui/dusk/StatusScreen'
import { useGoBack } from '@/hooks/useGoBack'

export default function Forbidden() {
  const goBack = useGoBack()

  return (
    <StatusScreen
      code={403}
      figure={<StatusFigure kind="forbidden" />}
      title="접근 권한이 없습니다"
      description="지금 계정으로는 이 페이지를 볼 수 없습니다."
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
