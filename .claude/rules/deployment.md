---
paths:
  - ".github/workflows/**"
  - ".github/dependabot.yml"
  - "next.config.ts"
---

# 배포 설정을 건드릴 때

## 배포 경로는 하나다

GitHub Actions(`.github/workflows/deploy.yml`) → S3 → CloudFront. 과거 Docker·CodeBuild·CodeDeploy 배포 파일(`Dockerfile`, `docker-compose.yml`, `appspec.yml`, `buildspec.yml`, `scripts/deploy.sh`)은 2026-01 이후 쓰이지 않아 2026-12에 지웠다. `Dockerfile`은 `.env`를 이미지 레이어에 넣는 구조였으므로 되살리지 마라.

워크플로의 `env`에는 코드가 실제로 읽는 `NEXT_PUBLIC_*`만 둔다. `NEXT_PUBLIC_*`는 번들에 그대로 박히므로, 쓰지 않는 키를 넘기면 노출면만 늘어난다.

## 서버가 없다

`next.config.ts`의 `output: 'export'`로 정적 파일을 생성해 S3에 올린다. **SSR·ISR·Route Handler·미들웨어·서버 액션은 동작하지 않는다.** 데이터는 클라이언트에서 백엔드 API를 직접 호출해 가져온다.

`trailingSlash: true`이므로 내부 링크 경로 끝에 슬래시가 붙고, 이미지는 `unoptimized: true`라 `next/image` 최적화가 꺼져 있다.

## 초록불이 반영을 뜻하지 않는다

S3 sync는 즉시지만 **CloudFront 캐시 무효화 전파에 시간이 걸린다.** Actions가 성공해도 사용자가 보는 것은 아직 구버전일 수 있다.

배포 후에는 실제 사이트에서 확인한다. 캐시 때문에 헷갈리면 쿼리스트링을 붙이거나 시크릿 창으로 연다.
