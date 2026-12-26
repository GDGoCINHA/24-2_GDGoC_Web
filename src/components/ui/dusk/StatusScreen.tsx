import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'

import gdgocPcLogo from '@public/icons/gdgocIcon/pc.svg'

const BRAND_CLASS = 'flex items-center gap-[11px]'

export interface StatusScreenProps {
  title: string
  description: ReactNode
  /** 제목 위에 놓는 선 그림. 로딩의 진행 막대와 같은 선이 화면마다 다르게 멈춰 있다. */
  figure?: ReactNode
  /** 401·404 같은 상태 코드. */
  code?: string | number
  /** 버튼들. */
  actions?: ReactNode
  /** 제목과 설명 사이. 로딩의 진행 막대 자리다. */
  children?: ReactNode
  /** 로딩은 잠깐 떴다 사라지므로 로고를 링크로 만들지 않는다. */
  linkBrand?: boolean
}

/**
 * 로딩·401·403·404·500 이 함께 쓰는 전체 화면 틀.
 *
 * 로딩에서 에러로 넘어갈 때 로고·제목·바닥글이 제자리에 있어야 같은 사이트로 읽힌다.
 * 화면마다 따로 그리면 다시 어긋나므로 바탕과 배치는 여기서만 정한다.
 */
export default function StatusScreen({
  title,
  description,
  figure,
  code,
  actions,
  children,
  linkBrand = true
}: StatusScreenProps) {
  const brand = (
    <>
      <Image src={gdgocPcLogo} alt="" priority className="block h-[22px] w-auto opacity-85" />
      <span className="text-[13px] text-dusk-ink-800">GDGoC INHA</span>
    </>
  )

  return (
    <div className="relative flex min-h-svh flex-col justify-between gap-12 overflow-hidden break-keep bg-dusk-base px-[clamp(20px,4vw,44px)] pb-[34px] pt-[30px] font-pretendard text-dusk-ink-100">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 86% at 50% 118%, rgba(208,129,85,0.16) 0%, rgba(208,129,85,0) 60%), radial-gradient(90% 70% at 12% 6%, rgba(110,74,134,0.16) 0%, rgba(110,74,134,0) 62%)'
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[6] opacity-[0.28] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix type='saturate' values='0'/></filter><rect width='160' height='160' filter='url(%23n)' opacity='0.5'/></svg>\")"
        }}
      />

      <div className="relative flex">
        {linkBrand ? (
          // 글자 높이만으로는 누를 곳이 좁다. 음수 여백으로 자리는 두고 터치 영역만 넓힌다.
          <Link href="/" className={`${BRAND_CLASS} -m-2.5 p-2.5`}>
            {brand}
          </Link>
        ) : (
          <div className={BRAND_CLASS}>{brand}</div>
        )}
      </div>

      <main className="relative mx-auto flex w-full max-w-[476px] flex-col items-start gap-[22px]">
        {(figure || code) && (
          <div className="mb-1.5 flex w-full items-center gap-5">
            {code && <span className="text-[15px] font-medium text-ember">{code}</span>}
            {figure}
          </div>
        )}
        <h1 className="text-balance text-[clamp(30px,4.6vw,58px)] font-semibold leading-[1.16] tracking-[-0.04em]">
          {title}
        </h1>
        {children}
        <div className="text-[15px] leading-[1.7] text-dusk-ink-600">{description}</div>
        {actions && <div className="mt-3 flex flex-wrap gap-2.5">{actions}</div>}
      </main>

      <div className="relative flex flex-wrap items-center justify-between gap-x-5 gap-y-1 text-[13px] text-dusk-ink-800">
        <span>모두가 함께하는 성장을 꿈꿉니다.</span>
        <span>Inha University</span>
      </div>
    </div>
  )
}
