# Step 2: youtube-service

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/PRD.md`
- `/docs/ARCHITECTURE.md`
- `/docs/ADR.md` (특히 ADR-005: SDK 외 추상화 없음 — fetch로 REST 직접 호출)
- `/CLAUDE.md`
- `/.env.example` (`YOUTUBE_API_KEY` 확인)
- Step 1에서 생성된 `src/types/index.ts`, `src/lib/parse-handle.ts`

이전 step에서 만들어진 타입과 `parseHandle`을 꼼꼼히 읽고, 그 출력 형태를 그대로 활용하라.

## 작업

`src/services/youtube.ts`를 작성한다. **YouTube Data API v3를 `fetch`로 직접 호출**하며(별도 클라이언트 라이브러리·래퍼 계층 금지, ADR-005), 다음 `async` 함수들을 export 한다:

```ts
// 핸들/URL을 channelId와 채널명으로 해석한다.
// parseHandle 결과의 kind가 'handle'이면 채널 검색(또는 forHandle)으로, 'channelId'이면 그대로 사용.
export async function resolveChannel(input: string): Promise<{ channelId: string; title: string }>;

// 채널의 최근 업로드 영상을 조회수·태그 포함해 가져온다 (max 기본 20).
export async function getRecentVideos(channelId: string, max?: number): Promise<VideoStat[]>;

// 키워드로 최근 영상을 검색해 트렌딩 후보를 가져온다 (조회수 포함).
// 정렬·상위 N 컷은 호출부(route)에서 lib.rankTrending이 담당하므로 여기서는 후보만 반환.
export async function searchTrending(keywords: string[], opts?: { publishedAfterDays?: number; max?: number }): Promise<TrendingVideo[]>;
```

구현 지침:

- API 키는 `process.env.YOUTUBE_API_KEY`로만 읽는다. 키가 없으면 명확한 메시지로 에러를 throw 한다 (예: `"YOUTUBE_API_KEY가 설정되지 않았습니다"`).
- `getRecentVideos`/`searchTrending`은 조회수를 포함해야 하므로 `search.list` 또는 `playlistItems.list`로 영상 ID를 모은 뒤 `videos.list`(part=statistics,snippet)로 통계를 보강하는 흐름을 사용한다.
- `searchTrending`의 `publishedAfterDays` 기본값은 90일. `publishedAfter` 파라미터로 최근 영상만 검색한다.
- 응답이 비거나 채널을 못 찾으면 빈 결과가 아닌 의미 있는 에러/빈 배열을 일관되게 반환한다 (route에서 404 매핑에 사용).
- 반환 타입은 Step 1의 `VideoStat`, `TrendingVideo`를 정확히 따른다.

> 참고: 날짜 계산(`publishedAfter`)은 이 서비스 함수 내부에서 `new Date()`를 사용해도 된다. (lib/ 순수 함수가 아니라 I/O 서비스이므로 허용)

## Acceptance Criteria

```bash
npm run build   # 타입 에러 없음
npm run lint
```

> 실제 네트워크 호출 테스트는 API 키가 필요하므로 이 step의 AC에 포함하지 않는다 (ADR-004). 빌드 타입 체크로 시그니처 정합성만 검증한다.

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트를 확인한다:
   - 파일이 `src/services/youtube.ts`에 있고 평범한 `async` 함수로 구성됐는가? (클래스·팩토리 금지)
   - API 키를 `process.env`로만 읽는가? (클라이언트로 노출 금지)
   - 반환 타입이 Step 1 타입과 일치하는가?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 2를 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary": "youtube.ts export 함수 시그니처와 사용한 YouTube API 엔드포인트 요약"`
   - 실패(3회) → `"status": "error"`, `"error_message"`
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"`

## 금지사항

- `youtube.ts`를 클래스나 팩토리로 추상화하지 마라. 이유: 호출 지점이 적은 MVP에서 불필요 (CLAUDE.md, ADR-005).
- googleapis 같은 무거운 클라이언트 라이브러리를 추가하지 마라. 이유: `fetch`로 충분하고 의존성을 줄인다 (ADR-005).
- 이 파일을 클라이언트 컴포넌트에서 import 하게 만들지 마라. 이유: 키가 브라우저로 노출된다 (CLAUDE.md CRITICAL).
- 추천 생성(Claude) 로직을 여기에 넣지 마라. 이유: Step 3 recommend.ts의 범위다.
- 기존 테스트를 깨뜨리지 마라
