# 프로젝트: NextUp — YouTube 다음 콘텐츠 추천기

## 기술 스택
- Next.js 15 (App Router)
- TypeScript (strict mode)
- Tailwind CSS
- 외부 API: YouTube Data API v3, Anthropic Claude API

## 아키텍처 규칙
- CRITICAL: 모든 외부 API 호출(YouTube·Claude)은 `app/api/` 라우트 핸들러에서만 처리한다.
- CRITICAL: 클라이언트 컴포넌트에서 외부 API나 API 키를 직접 다루지 말 것. 키는 서버 환경 변수(`process.env`)로만 접근한다.
- 컴포넌트는 `components/`, 타입은 `types/`, 순수 함수는 `lib/`, 외부 API 래퍼는 `services/`에 둔다.
- `services/`는 클래스/팩토리가 아닌 평범한 `async` 함수로 작성한다. 한 번만 쓰이는 추상화를 만들지 말 것.

## 개발 프로세스
- CRITICAL: `lib/` 순수 함수는 테스트를 먼저 작성하고 통과시킨다 (TDD). `services/`·`components/`·라우트는 유닛 테스트 대신 `npm run build` 통과 + 수동 검증으로 대체한다 (근거: docs/ADR.md ADR-004).
- 커밋 메시지는 conventional commits 형식을 따를 것 (feat:, fix:, docs:, refactor:)

## 명령어
npm run dev      # 개발 서버
npm run build    # 프로덕션 빌드
npm run lint     # ESLint
npm run test     # 테스트 (vitest)
