import type { ReactNode } from 'react'

export type StatusFigureKind = 'unauthorized' | 'forbidden' | 'not-found' | 'error'

const LINE = 'rgba(240,234,228,0.26)'
const EMBER = 'var(--color-ember)'

/**
 * 로딩의 진행 막대가 끝까지 가지 못한 이유를 선 하나로 그린다.
 * 멈춘 상태를 나타내는 그림이라 움직이지 않는다.
 */
const FIGURES: Record<StatusFigureKind, ReactNode> = {
  // 목적지는 있는데 아직 닿지 않았다 — 로그인하면 이어진다
  unauthorized: (
    <>
      <path d="M0 20H88" stroke={EMBER} />
      <path d="M88 20H290" stroke={LINE} strokeDasharray="3 7" />
      <circle cx="299" cy="20" r="8" stroke={EMBER} />
    </>
  ),
  // 벽에 막혔다
  forbidden: (
    <>
      <path d="M0 20H190" stroke={EMBER} />
      <path d="M190 4V36" stroke={EMBER} strokeWidth="3" />
      <path d="M204 20H320" stroke={LINE} />
    </>
  ),
  // 길이 중간에 비어 있다
  'not-found': (
    <>
      <path d="M0 20H112" stroke={EMBER} />
      <circle cx="112" cy="20" r="3" fill={EMBER} />
      <circle cx="208" cy="20" r="3" fill="#6b626b" />
      <path d="M211 20H320" stroke={LINE} />
    </>
  ),
  // 선이 어긋났다
  error: (
    <>
      <path d="M0 20H132L144 6L160 34L172 20" stroke={EMBER} strokeLinejoin="round" />
      <path d="M172 20H320" stroke={LINE} />
    </>
  )
}

export default function StatusFigure({ kind }: { kind: StatusFigureKind }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 40"
      fill="none"
      strokeWidth="1.5"
      className="block h-auto w-full min-w-0 max-w-[320px]"
    >
      {FIGURES[kind]}
    </svg>
  )
}
