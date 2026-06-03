# Step 5: ui

## 읽어야 할 파일

먼저 아래 파일들을 읽고 프로젝트의 아키텍처와 설계 의도를 파악하라:

- `/docs/PRD.md` (사용자 플로우 3상태, 결과 대시보드 A→B→C, 디자인 방향)
- `/docs/ARCHITECTURE.md` (page.tsx는 Client Component, useState로 상태 관리)
- `/docs/ADR.md` (ADR-001: 단일 페이지 + 상태 전환)
- `/CLAUDE.md`
- Step 1: `src/types/index.ts` (`AnalyzeResult`, `ChannelAnalysis`, `TrendingVideo`, `Recommendation`)
- Step 4: `src/app/api/analyze/route.ts` (응답 형태 = `AnalyzeResult`, 에러 응답 `{ error }`)
- Step 0: `src/app/page.tsx`(플레이스홀더), `src/app/globals.css`

이전 step의 API 응답 타입(`AnalyzeResult`)을 정확히 받아 렌더하라.

## 작업

`src/app/page.tsx`를 실제 UI로 완성하고, `src/components/`에 표시 컴포넌트를 만든다.

### `src/app/page.tsx` (Client Component, `"use client"`)

`useState`로 3상태를 관리한다 (ADR-001, 외부 상태관리 라이브러리 금지):

- 입력값(handle), 로딩 여부, 결과(`AnalyzeResult | null`), 에러(`string | null`)
- [분석하기] → `fetch('/api/analyze', { method: 'POST', body: JSON.stringify({ handle }) })`
- 응답에 따라 로딩 → 결과 또는 에러 표시. 에러 시 사용자 친화적 메시지.

### `src/components/` (5개)

```
ChannelInput.tsx     // ① 핸들/URL 입력 + [분석하기] 버튼 (로딩 중 비활성화)
LoadingState.tsx     // ② "채널 수집 → 트렌딩 탐색 → 추천 생성" 단계 표시
ChannelAnalysis.tsx  // ③A ChannelAnalysis 렌더 (주제·정체성·잘 된 패턴)
TrendingList.tsx     // ③B TrendingVideo[] 렌더 (제목·채널·조회수, 영상 링크)
RecommendCard.tsx    // ③C Recommendation 1개 렌더 (제목안·유형·한 줄 이유·참고 영상)
```

결과 대시보드는 PRD대로 **A(내 채널) → B(트렌딩 5) → C(추천 카드 3~5)** 순서로 위에서 아래로 배치한다.

### 디자인 (PRD)

- Tailwind로 미니멀하게. 무채색 베이스 + 포인트 1색.
- 추천 카드(C)가 시각적으로 가장 눈에 띄게 한다 (사용자의 최종 목적).
- 트렌딩 영상은 `https://youtube.com/watch?v={videoId}`로 새 탭 링크.

## Acceptance Criteria

```bash
npm run build   # 타입·빌드 에러 없음
npm run lint
```

수동 검증 (ADR-004 — UI는 수동 확인):
1. `.env.local`에 키가 있으면 `npm run dev` 후 실제 채널 핸들로 분석 → A/B/C가 렌더되는지 확인.
2. 키가 없거나 잘못된 핸들이면 에러 메시지가 깨지지 않고 표시되는지 확인.

## 검증 절차

1. 위 AC 커맨드(`npm run build`, `npm run lint`)를 실행한다.
2. 아키텍처 체크리스트를 확인한다:
   - `page.tsx`가 `"use client"`이고 `useState`로만 상태를 관리하는가? (외부 상태관리 라이브러리 금지)
   - 컴포넌트가 `src/components/`에 있는가?
   - 클라이언트가 `/api/analyze`만 호출하고 외부 API·키를 직접 다루지 않는가? (CLAUDE.md CRITICAL)
   - 결과가 A→B→C 순서로 렌더되는가? (PRD)
3. 결과에 따라 `phases/0-mvp/index.json`의 step 5를 업데이트한다:
   - 성공 → `"status": "completed"`, `"summary": "page.tsx 상태 구조와 생성된 컴포넌트 목록 요약"`
   - 실패(3회) → `"status": "error"`, `"error_message"`
   - 사용자 개입 필요 (실제 동작 확인에 API 키 필요 등) → `"status": "blocked"`, `"blocked_reason"`

## 금지사항

- 클라이언트에서 YouTube/Claude API나 키를 직접 호출하지 마라. 이유: 키 노출 (CLAUDE.md CRITICAL). 오직 `/api/analyze`만 호출한다.
- Redux/Zustand 등 상태관리 라이브러리를 추가하지 마라. 이유: `useState`로 충분 (ADR-001).
- 결과 저장·히스토리·로그인 UI를 만들지 마라. 이유: MVP 제외 사항 (PRD).
- 라우팅(추가 페이지)을 도입하지 마라. 이유: 단일 페이지 + 상태 전환 (ADR-001).
- 기존 테스트를 깨뜨리지 마라
