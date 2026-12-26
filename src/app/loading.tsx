import StatusScreen from '@/components/ui/dusk/StatusScreen'

/**
 * 페이지 전환 사이에 잠깐 뜨는 화면.
 *
 * 실제로 보이는 시간이 0.5초 남짓이라 **완주하지 않는 연출은 넣지 않는다.** 예전 구현은
 * 3초 주기로 문구를 갈아끼우고 무한 진행바를 돌렸는데, 그 주기가 한 바퀴 돌기 전에 화면이
 * 사라져 "무언가 버벅이다 만" 인상만 남았다. 지금은 선을 지나가는 막대 하나만 움직인다.
 *
 * 전역 `overflow: hidden` 을 주입하던 것도 걷어냈다. 이 화면은 스크롤이 필요 없고,
 * 전역 스타일을 건드리면 다음 페이지까지 영향이 남는다.
 */
export default function Loading() {
  return (
    <div role="status" aria-label="페이지 로딩 중">
      <StatusScreen title="불러오는 중" description="잠시만 기다려 주세요." linkBrand={false}>
        <div className="h-px w-full max-w-[320px] overflow-hidden bg-[rgba(240,234,228,0.14)]">
          <span className="animate-gdg-sweep block h-full w-1/4 bg-ember" />
        </div>
      </StatusScreen>
    </div>
  )
}
