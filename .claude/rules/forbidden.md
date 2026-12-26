---
paths:
  - "src/app/**"
  - "src/components/**"
  - "src/hooks/**"
  - "src/lib/api/**"
  - "src/services/**"
---

# 403(권한 부족)을 처리할 때

전역 처리는 없다. 예전에는 모든 403 에 알림을 띄우고 홈으로 보냈는데, 모집 마감 같은 403 에도 같은 안내가 뜨고 보던 화면을 잃어서 2026-12에 지웠다. 되살리지 마라.

## `status === 403` 으로 판정하지 않는다

리프레시 토큰이 만료돼도 서버는 403(`INVALID_REFRESH_TOKEN`)을 준다. 그건 로그인 만료다. `src/lib/api/permissionDenied.ts` 의 `isPermissionDenied(error)` 를 쓴다. axios 와 `authorizedFetch` 의 에러를 모두 받는다.

## 무엇이 막혔는지에 따라 다르게 보여준다

| 막힌 것 | 처리 |
|---|---|
| 페이지를 여는 데 꼭 필요한 첫 조회 | 본문 대신 `<ForbiddenScreen />`. 주소는 그대로 두고, 알림도 이동도 없다 |
| 사용자가 누른 동작(저장·삭제·승인 등) | 화면과 입력을 두고, 그 화면이 쓰던 방식(인라인 또는 alert)으로 **한 번만** 안내 |
| 보조 조회(탭·통계·부가 목록) | 그 영역의 오류 표시만 |
| 기간·조건 때문에 거절(모집 마감, 신청 자격) | `ForbiddenScreen` 을 쓰지 않는다. 서버 문구를 기존 오류 자리에 보여준다 |

GET 이라고 모두 첫 줄은 아니다. 한 번 열린 화면에서 다시 조회하다 막힌 것이면 화면을 바꾸지 않는다. 작성 중이던 내용이 사라진다.

## 동작 실패 문구는 `readClubError` 로 만든다

`src/services/club/clubClient.ts` 에 있지만 소모임 전용이 아니다. 서버 `message` 를 먼저 쓰고, 문구 없는 권한 부족이면 `권한이 없습니다.`, 그 밖에는 넘긴 기본 문구를 준다. 토큰 갱신 실패 문구는 걸러낸다.

## 역할로 화면을 막을 때는 비로그인을 가른다

정적 HTML 은 `user` 없이 그려진다. 역할만 보고 `ForbiddenScreen` 을 내보내면 권한이 있는 사람에게도 403 화면이 잠깐 보인다. `user` 가 있을 때만 `ForbiddenScreen` 을 쓴다(`src/app/board/*/{trash,new}/page.tsx`).

대시보드는 `ApiCodeGuard` 가 서버에 물어 막는다. 권한 부족은 403 화면, 서버·네트워크 오류는 다시 시도 화면, 로그인 만료만 로그인으로 보낸다.

## Next 의 `forbidden()` 을 호출하지 않는다

`experimental.authInterrupts` 를 켜지 않았다. `ForbiddenScreen`(`src/components/ui/dusk/`)을 직접 렌더한다.
