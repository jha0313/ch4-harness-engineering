# Step 4: api-route

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/PRD.md` (사용자 플로우)
- `/docs/ARCHITECTURE.md` (데이터 흐름 — 이 step이 그 파이프라인을 조립한다)
- `/docs/ADR.md` (ADR-002: 외부 API는 서버 라우트에서만, 엔드포인트 1개)
- `/CLAUDE.md`
- Step 1: `src/types/index.ts`, `src/lib/parse-handle.ts`, `src/lib/keywords.ts`, `src/lib/rank-trending.ts`
- Step 2: `src/services/youtube.ts`
- Step 3: `src/services/recommend.ts`

이전 step에서 만든 lib·services의 정확한 시그니처를 확인하고 그대로 조립하라.

## 작업

`src/app/api/analyze/route.ts`를 작성한다. **POST 핸들러 하나**로 ARCHITECTURE.md의 데이터 흐름 전체를 조립한다:

```ts
// POST /api/analyze
// 요청 body: { handle: string }
// 응답: AnalyzeResult (200) | { error: string } (4xx/5xx)
export async function POST(req: Request): Promise<Response>;
```

파이프라인(ARCHITECTURE.md 데이터 흐름 그대로):

1. body에서 `handle`을 읽는다. 비어 있으면 400.
2. `youtube.resolveChannel(handle)` → `youtube.getRecentVideos(channelId)`
3. `lib.extractKeywords(recentVideos)` → `youtube.searchTrending(keywords)` → `lib.rankTrending(candidates, 5)`
4. `recommend.generateRecommendations({ channelTitle, recentVideos, trending })`
5. `{ analysis, trending, recommendations }`(= `AnalyzeResult`)를 `Response.json`으로 반환.

에러 처리는 **딱 3가지 상황만** 명확히 매핑한다 (그 외 방어 코드 추가 금지):

- API 키 없음 (`YOUTUBE_API_KEY`/`ANTHROPIC_API_KEY` 미설정) → **500**, `"환경 변수가 설정되지 않았습니다"` 류 메시지
- 채널을 찾을 수 없음 → **404**, `"채널을 찾을 수 없습니다"`
- 외부 API 호출 실패 → **502**, 원인 메시지

라우트는 Node 런타임에서 동작해야 한다 (`process.env` 접근). Edge 런타임으로 설정하지 마라.

## Acceptance Criteria

```bash
npm run build   # 타입 에러 없음 — 모든 lib/service 시그니처가 맞물리는지 검증
npm run lint
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트를 확인한다:
   - 외부 API 호출이 전부 이 라우트(서버) 안에서만 일어나는가? (ADR-002, CLAUDE.md CRITICAL)
   - 엔드포인트가 `/api/analyze` 하나인가? (추가 엔드포인트 생성 금지)
   - lib·services 함수를 직접 조립했는가? (중복 로직 재작성 금지)
   - 에러가 위 3가지로만 매핑되는가?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 4를 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary": "route.ts 파이프라인 단계와 에러 매핑(상태코드) 요약"`
   - 실패(3회) → `"status": "error"`, `"error_message"`
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"`

## 금지사항

- 추가 API 엔드포인트를 만들지 마라. 이유: 플로우가 선형이라 1개로 충분 (ADR-002).
- lib/service의 로직을 라우트에 다시 구현하지 마라. 이유: 중복. 이미 만든 함수를 조립만 하라.
- 캐싱·레이트리밋·재시도·로깅 미들웨어를 추가하지 마라. 이유: MVP 범위 밖 (PRD 제외 사항).
- Edge 런타임으로 설정하지 마라. 이유: `process.env` 기반 키 접근과 SDK 호환.
- 기존 테스트를 깨뜨리지 마라
