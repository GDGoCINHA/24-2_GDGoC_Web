---
paths:
  - "src/lib/api/**"
  - "src/app/api/**"
  - "src/types/**"
  - "src/utils/safeUrl.ts"
  - "src/components/ui/common/SafeExternalLink.tsx"
---

# API 호출부를 건드릴 때

## Route Handler를 만들지 마라

static export는 Route Handler(`src/app/api/**/route.ts`)를 지원하지 않는다. 예전에 남아 있던 POST 핸들러 4개와 호출처 없는 옛 OAuth 코드(`src/services/auth/signin/`)는 2026-12에 지웠다.

인증 흐름은 `src/lib/api/`의 axios 클라이언트가 백엔드를 **직접 호출**하는 방식이다. 액세스 토큰은 localStorage에 저장하고 `Authorization: Bearer`로 보낸다.

## 사용자가 조작할 수 있는 URL은 `src/utils/safeUrl.ts`를 거친다

- 로그인 후 돌아갈 경로 같은 내부 이동: `toSafeInternalPath`
- 사람이 입력한 외부 링크: `<SafeExternalLink>`(`src/components/ui/common/`) 또는 `openExternalUrl`
- 토큰을 붙일지 판단: `isSameOrigin` (`authorizedFetch`가 쓴다)

화면 코드에 `startsWith('/')`나 `^https?://` 정규식을 다시 쓰지 않는다. 판정을 한곳에 두어야 우회가 생겼을 때 한 번에 고친다.

## 인증 요청은 `authorizedClient`를 통한다

인증이 필요한 요청은 `src/lib/api/authorizedClient.ts`(axios) 또는 `authorizedFetch.ts`를 쓴다. `axios`를 새로 생성해 직접 호출하지 않는다 — **토큰 주입과 401 재발급 인터셉터를 우회하게 된다.**

## 403 은 요청한 화면이 처리한다

인증 클라이언트는 403 에 알림도 이동도 하지 않는다. 자기 요청의 403 에 표시만 남기고 에러를 그대로 던진다. 화면에서 어떻게 보여줄지는 `forbidden.md` 를 따른다.

## 백엔드 응답은 래퍼에 싸여 온다

모든 API는 다음 형태로 감싸여 온다. `data`를 바로 쓰지 말고 이 래퍼를 벗겨야 한다.

```ts
{ code: number, message: string, data: T, meta?: M }
```

`meta`에는 페이징 정보가 들어온다. `null` 필드는 응답에서 생략된다.

## 타입은 수동 관리다

Server는 `springdoc-openapi`로 스펙을 노출하지만 **자동 생성 파이프라인이 없다.** `src/types/`를 손으로 맞춘다.

따라서 **Server의 DTO가 바뀌면 Web의 대응 타입도 같은 작업에서 함께 고쳐야 한다. 빌드가 알려주지 않는다.**

## 백엔드 주소는 빌드 타임에 박힌다

`NEXT_PUBLIC_BASE_API_URL`은 번들에 인라인되므로 **런타임에 바꿀 수 없다.** 하드코딩하지 않는다.
