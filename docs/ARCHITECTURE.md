# 아키텍처

## 디렉토리 구조
```
src/
├── app/
│   ├── layout.tsx              # 루트 레이아웃
│   ├── globals.css             # Tailwind
│   ├── page.tsx                # 단일 페이지 (입력→로딩→결과, Client Component)
│   └── api/analyze/route.ts    # 유일한 엔드포인트 (분석 파이프라인)
├── components/                 # 결과 표시 UI (입력/로딩/분석/트렌딩/추천카드)
├── services/                   # 외부 API 래퍼 (youtube.ts, recommend.ts)
├── lib/                        # 순수 함수 (parse-handle, keywords, rank-trending)
└── types/                      # TypeScript 타입 (index.ts)
```

## 패턴
- Server Components 기본. 단, `page.tsx`는 입력/로딩/결과 상태를 다루므로 Client Component.
- `services/`는 클래스가 아닌 평범한 `async` 함수로 구성. 추상화 레이어를 두지 않는다.
- 외부 API 호출은 전부 `app/api/analyze/route.ts`(서버)에서만. 클라이언트는 `fetch`로 자체 API만 호출.

## 데이터 흐름
```
사용자 입력(@핸들)
  → page.tsx(Client) fetch POST /api/analyze
  → route.ts:
      youtube.resolveChannel → youtube.getRecentVideos
      → lib.extractKeywords
      → youtube.searchTrending → lib.rankTrending
      → recommend.generateRecommendations (Claude)
  → JSON 응답 { analysis, trending, recommendations }
  → page.tsx 결과 상태 갱신 → 대시보드 렌더 (A→B→C)
```

## 상태 관리
- 서버: 무상태. `/api/analyze`는 요청마다 독립 처리(저장 없음).
- 클라이언트: `page.tsx`의 `useState` — 입력값 / 로딩 / 결과(+에러). 외부 상태관리 라이브러리 없음.
