# Step 1: types-and-lib

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/PRD.md`
- `/docs/ARCHITECTURE.md`
- `/docs/ADR.md` (특히 ADR-004: 테스트는 lib/ 순수 함수에만 TDD)
- `/CLAUDE.md`
- Step 0에서 생성된 `package.json`, `tsconfig.json` (스크립트·경로 alias 확인)

이전 step에서 만들어진 설정을 꼼꼼히 읽고, 설계 의도를 이해한 뒤 작업하라.

## 작업

공유 타입과 `lib/` 순수 함수를 작성한다. **ADR-004에 따라 이 step의 lib 함수는 TDD로 작성한다 — 테스트를 먼저 쓰고, 실패를 확인한 뒤, 통과시킨다.**

### 1. 테스트 러너 설정

`vitest`를 devDependency로 설치하고 `package.json`에 `"test": "vitest run"` 스크립트를 추가하라. 별도 환경(jsdom 등)은 필요 없다 — 순수 함수만 테스트한다.

### 2. `src/types/index.ts`

다음 인터페이스를 정의한다 (필드는 설계 의도에 맞게 조정 가능하나, 레이어 간 데이터 흐름은 ARCHITECTURE.md를 따른다):

```ts
export interface VideoStat {
  videoId: string;
  title: string;
  viewCount: number;
  publishedAt: string;   // ISO 8601
  tags?: string[];
}

export interface TrendingVideo {
  videoId: string;
  title: string;
  channelTitle: string;
  viewCount: number;
  publishedAt: string;   // ISO 8601
  url: string;
}

export interface ChannelAnalysis {
  channelTitle: string;
  topics: string[];      // 채널의 핵심 주제
  identity: string;      // 채널 정체성 한두 문장
  winningPattern: string; // 잘 된 영상의 공통 패턴
}

export interface Recommendation {
  title: string;             // 제목안
  type: string;              // 콘텐츠 유형 (예: 리스트형, 튜토리얼)
  reason: string;            // 한 줄 이유 (간단히)
  referenceVideoId?: string; // 참고한 트렌딩 영상
}

export interface AnalyzeResult {
  analysis: ChannelAnalysis;
  trending: TrendingVideo[];
  recommendations: Recommendation[];
}
```

### 3. `src/lib/` 순수 함수 (각각 `*.test.ts` 먼저 작성)

```ts
// parse-handle.ts
// "@foo", "https://youtube.com/@foo", "https://youtube.com/channel/UC...", "youtube.com/c/foo" 등
// 다양한 입력을 받아 식별자로 정규화한다.
export function parseHandle(input: string): { kind: 'handle' | 'channelId'; value: string };

// keywords.ts
// 최근 영상들의 제목·태그에서 채널의 핵심 키워드를 빈도 기반으로 뽑는다.
export function extractKeywords(videos: VideoStat[], max?: number): string[]; // max 기본 3

// rank-trending.ts
// 검색 후보를 조회수·최근성으로 정렬해 상위 N개만 반환한다.
export function rankTrending(candidates: TrendingVideo[], limit?: number): TrendingVideo[]; // limit 기본 5
```

테스트는 경계 케이스를 포함하라: `parseHandle`은 `@` 유무·URL 형태·channelId(UC로 시작) 구분, `extractKeywords`는 빈 배열·중복 태그, `rankTrending`은 limit 초과·동점 처리.

## Acceptance Criteria

```bash
npm test        # vitest — lib 테스트 전부 통과
npm run build   # 타입 에러 없음
```

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트를 확인한다:
   - 타입은 `src/types/index.ts`, 순수 함수는 `src/lib/`에 있는가? (ARCHITECTURE.md)
   - lib 함수에 외부 의존(fetch, env, SDK)이 전혀 없는가? (순수 함수여야 함)
   - 테스트를 먼저 작성했는가? (ADR-004 TDD)
3. 결과에 따라 `phases/0-mvp/index.json`의 step 1을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary": "생성된 타입·lib 함수 시그니처와 파일 경로 요약"`
   - 실패(3회) → `"status": "error"`, `"error_message"`
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"`

## 금지사항

- `lib/` 함수 안에서 `fetch`·`process.env`·외부 SDK를 호출하지 마라. 이유: 순수 함수여야 테스트가 결정적이고, 외부 I/O는 Step 2~3의 services/ 책임이다.
- 테스트 없이 구현부터 작성하지 마라. 이유: ADR-004의 TDD 규칙 위반.
- services/·components/·route 파일을 만들지 마라. 이유: 이후 step의 범위다.
- 기존 테스트를 깨뜨리지 마라
