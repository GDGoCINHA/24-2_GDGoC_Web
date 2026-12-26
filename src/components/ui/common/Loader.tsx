type LoaderProps = {
  isLoading?: boolean
}

/**
 * 요청이 끝날 때까지 화면을 덮는 막. 전체 화면 로딩(`app/loading.tsx`)과 같은 진행 막대를 쓴다.
 *
 * 온보딩 계열(dusk)과 관리자(lavender) 화면이 함께 쓰므로 막대는 어느 쪽 강조색도 아닌
 * 밝은 잉크색으로 둔다.
 */
const Loader = ({ isLoading = true }: LoaderProps) => {
  if (!isLoading) return null

  return (
    <div
      role="status"
      aria-label="불러오는 중"
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-5 bg-[rgba(20,16,25,0.82)] font-pretendard backdrop-blur-[6px]"
    >
      <p className="text-[15px] text-dusk-ink-300">불러오는 중</p>
      <div className="h-0.5 w-[180px] overflow-hidden rounded-full bg-[rgba(240,234,228,0.16)]">
        <span className="animate-gdg-sweep block h-full w-1/4 rounded-full bg-dusk-ink-100" />
      </div>
    </div>
  )
}

export default Loader
