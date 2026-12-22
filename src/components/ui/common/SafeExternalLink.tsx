import type { AnchorHTMLAttributes, ReactNode } from 'react'

import { toSafeExternalUrl } from '@/utils/safeUrl'

type AnchorProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'target' | 'rel'>

export interface SafeExternalLinkProps extends AnchorProps {
  /** 사용자 입력이나 서버 응답에서 온, 검증되지 않은 주소. */
  href: unknown
  /** 주소가 안전하지 않을 때 대신 그릴 것. 기본은 아무것도 그리지 않는다. */
  fallback?: ReactNode
  children: ReactNode
}

/**
 * 사람이 입력한 외부 주소를 새 탭 링크로 그린다.
 *
 * http(s) 주소일 때만 `<a>` 를 렌더하고, 그 밖의 값이면 `fallback` 을 렌더한다.
 * `target` 과 `rel` 은 여기서 고정한다 — 호출부마다 빠뜨리거나 다르게 쓰지 않게 하기 위해서다.
 * 내부 경로 링크에는 쓰지 않는다(그쪽은 `next/link`).
 */
export default function SafeExternalLink({
  href,
  fallback = null,
  children,
  ...anchorProps
}: SafeExternalLinkProps) {
  const safeHref = toSafeExternalUrl(href)
  if (!safeHref) return <>{fallback}</>

  return (
    <a {...anchorProps} href={safeHref} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}
