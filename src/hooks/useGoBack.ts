'use client'

import { useCallback } from 'react'
import { useRouter } from 'next/navigation'

/** 우리 사이트에서 넘어왔으면 직전 화면으로, 밖에서 바로 들어왔으면 홈으로 보낸다. */
export const useGoBack = () => {
  const router = useRouter()

  return useCallback(() => {
    if (document.referrer.startsWith(window.location.origin)) {
      router.back()
    } else {
      router.push('/')
    }
  }, [router])
}
