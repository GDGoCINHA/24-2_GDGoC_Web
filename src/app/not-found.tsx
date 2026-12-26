'use client'

import Link from 'next/link'

import { DUSK_GHOST_BUTTON, DUSK_PRIMARY_BUTTON } from '@/components/ui/dusk/DuskForm'
import StatusFigure from '@/components/ui/dusk/StatusFigure'
import StatusScreen from '@/components/ui/dusk/StatusScreen'
import { useGoBack } from '@/hooks/useGoBack'

export default function NotFound() {
  const goBack = useGoBack()

  return (
    <StatusScreen
      code={404}
      figure={<StatusFigure kind="not-found" />}
      title={'페이지를 찾을\u00a0수\u00a0없습니다'}
      description="주소가 바뀌었거나 삭제된 페이지입니다."
      actions={
        <>
          <Link href="/" className={DUSK_PRIMARY_BUTTON}>
            홈으로 이동
          </Link>
          <button type="button" onClick={goBack} className={DUSK_GHOST_BUTTON}>
            이전 페이지로
          </button>
        </>
      }
    />
  )
}
