import type { TrendingVideo } from '@/types';

// 트렌딩 후보를 조회수 내림차순, 동점 시 최근 영상 우선으로 정렬해 상위 N개만 반환한다.
// 입력을 변형하지 않는 순수 함수.
export function rankTrending(
  candidates: TrendingVideo[],
  limit = 5,
): TrendingVideo[] {
  return [...candidates]
    .sort(
      (a, b) =>
        b.viewCount - a.viewCount ||
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    )
    .slice(0, limit);
}
