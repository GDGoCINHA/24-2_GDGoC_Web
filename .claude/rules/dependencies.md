---
paths:
  - "package.json"
  - "yarn.lock"
---

# 의존성을 건드릴 때

## yarn만 쓴다

배포(`.github/workflows/deploy.yml`)와 PR CI(`ci.yml`)가 **`yarn install --frozen-lockfile`** 로 설치한다. lock 파일은 `yarn.lock` 하나뿐이다 — `package-lock.json`은 배포와 어긋나 2026-12에 지웠다. `npm install`을 돌려 `package-lock.json`을 다시 만들지 마라.

## 버전 고정은 `resolutions`와 `overrides`에 같이 적는다

`overrides`는 npm 전용이라 yarn v1은 읽지 않는다. 하위 의존성을 고정할 때는 **`resolutions`(yarn이 읽음)** 에 적고, npm으로 여는 사람을 위해 `overrides`에도 같은 값을 둔다.

## 보안 패치

Dependabot(`.github/dependabot.yml`)이 매주 `develop`으로 PR을 연다. 하위 의존성만 취약하면 해당 패키지의 `yarn.lock` 항목을 지우고 `yarn install`로 기존 범위 안에서 다시 잠그는 것이 가장 작은 변경이다.

## 로컬에 yarn이 없을 때

`npx --yes yarn@1.22.22`로 실행한다. corepack은 관리자 권한이 필요해 이 PC에서 막힌다.

## 검증

```bash
yarn build          # 정적 빌드 (out/ 생성). 성공(exit 0)이 유일한 게이트다
```

**테스트 인프라가 없다.** 검증은 `yarn build`와 수동 확인뿐이므로, 의존성 변경은 반드시 빌드까지 확인한다.
