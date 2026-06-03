# Step 3: recommend-service

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/PRD.md` (결과물 형태: 추천 카드 = 제목안 + 유형 + 한 줄 이유 + 참고 영상 1개)
- `/docs/ARCHITECTURE.md`
- `/docs/ADR.md` (ADR-003: 추천은 Claude 기반, 분석당 1회 호출)
- `/CLAUDE.md`
- `/.env.example` (`ANTHROPIC_API_KEY` 확인)
- Step 1의 `src/types/index.ts` (`ChannelAnalysis`, `Recommendation`, `VideoStat`, `TrendingVideo`)
- Step 2의 `src/services/youtube.ts` (입력으로 들어올 데이터 형태)

이전 step의 타입과 youtube.ts 반환 형태를 꼼꼼히 읽고 그대로 입력으로 받도록 작성하라.

## 작업

`src/services/recommend.ts`를 작성한다. **`@anthropic-ai/sdk`를 그대로 사용**하며(자체 래퍼 금지, ADR-005), 다음 함수를 export 한다:

```ts
export async function generateRecommendations(input: {
  channelTitle: string;
  recentVideos: VideoStat[];
  trending: TrendingVideo[];
}): Promise<{ analysis: ChannelAnalysis; recommendations: Recommendation[] }>;
```

구현 지침:

1. `@anthropic-ai/sdk`를 dependency로 설치한다.
2. API 키는 `process.env.ANTHROPIC_API_KEY`로만 읽는다. 없으면 명확한 메시지로 에러를 throw.
3. 모델은 `claude-sonnet-4-6`을 사용한다 (비용·속도 균형). `max_tokens`는 추천 3~5개 분량에 맞춰 적당히(예: 1500).
4. **구조화 출력**: 프롬프트로 "아래 JSON 스키마로만 응답하라"고 강제하고, 응답 텍스트를 `JSON.parse`로 파싱한다. (MVP라 tool use 대신 JSON 모드로 단순화) 파싱 실패에 대비해 코드블록(```json) 제거 등 최소한의 방어를 하되, 과한 복구 로직은 넣지 말 것.
5. 프롬프트 설계:
   - 입력: 채널명 + 최근 영상(제목·조회수) + 트렌딩 영상(제목·조회수).
   - 출력: `analysis`(topics, identity, winningPattern) + `recommendations` **3~5개**.
   - 각 recommendation은 `title`(제목안), `type`(유형), `reason`(**한 줄, 간단히** — PRD의 "아이디어 위주" 방침), `referenceVideoId`(트렌딩 영상 중 하나의 videoId).
   - 한국어로 생성하도록 지시한다.
6. 반환 타입은 Step 1의 `ChannelAnalysis`, `Recommendation`을 정확히 따른다.

> 호출은 분석당 1회로 제한한다 (ADR-003). 여러 번 호출하거나 재시도 루프를 만들지 마라.

## Acceptance Criteria

```bash
npm run build   # 타입 에러 없음
npm run lint
```

> 실제 호출은 API 키가 필요하므로 AC에 포함하지 않는다 (ADR-004). 빌드 타입 체크로 시그니처·파싱 정합성을 검증한다.

## 검증 절차

1. 위 AC 커맨드를 실행한다.
2. 아키텍처 체크리스트를 확인한다:
   - 파일이 `src/services/recommend.ts`에 있는가?
   - 모델이 `claude-sonnet-4-6`이고 호출이 1회인가? (ADR-003)
   - API 키를 `process.env`로만 읽는가?
   - 반환 타입이 Step 1 타입과 일치하고, recommendation의 `reason`이 "한 줄/간단히" 방침을 반영하는가?
3. 결과에 따라 `phases/0-mvp/index.json`의 step 3을 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary": "recommend.ts 함수 시그니처, 사용 모델, 출력 JSON 형태 요약"`
   - 실패(3회) → `"status": "error"`, `"error_message"`
   - 사용자 개입 필요 → `"status": "blocked"`, `"blocked_reason"`

## 금지사항

- Claude를 분석당 2회 이상 호출하거나 재시도 루프를 만들지 마라. 이유: 비용 억제 (ADR-003).
- 자체 HTTP 래퍼로 Anthropic API를 감싸지 마라. 이유: SDK를 그대로 쓴다 (ADR-005).
- `reason`을 장문 분석으로 만들지 마라. 이유: PRD 방침은 "간단히, 아이디어 위주"다.
- 이 파일을 클라이언트에서 import 하게 만들지 마라. 이유: 키 노출 (CLAUDE.md CRITICAL).
- 기존 테스트를 깨뜨리지 마라
