import { describe, it, expect } from 'vitest';
import { rankTrending } from './rank-trending';
import type { TrendingVideo } from '@/types';

function trending(
  id: string,
  viewCount: number,
  publishedAt = '2024-01-01T00:00:00Z',
): TrendingVideo {
  return {
    videoId: id,
    title: `title-${id}`,
    channelTitle: 'ch',
    viewCount,
    publishedAt,
    url: `https://youtu.be/${id}`,
  };
}

describe('rankTrending', () => {
  it('빈 배열은 빈 배열을 반환한다', () => {
    expect(rankTrending([])).toEqual([]);
  });

  it('조회수 내림차순으로 정렬한다', () => {
    const candidates = [trending('a', 100), trending('b', 300), trending('c', 200)];
    expect(rankTrending(candidates).map((v) => v.videoId)).toEqual(['b', 'c', 'a']);
  });

  it('limit 기본값 5로 상위만 반환한다', () => {
    const candidates = Array.from({ length: 7 }, (_, i) =>
      trending(`v${i}`, (i + 1) * 100),
    );
    expect(rankTrending(candidates)).toHaveLength(5);
  });

  it('명시한 limit을 초과하지 않는다', () => {
    const candidates = [trending('a', 100), trending('b', 300), trending('c', 200)];
    expect(rankTrending(candidates, 2).map((v) => v.videoId)).toEqual(['b', 'c']);
  });

  it('조회수가 동점이면 더 최근 영상이 앞선다', () => {
    const older = trending('old', 100, '2024-01-01T00:00:00Z');
    const newer = trending('new', 100, '2024-06-01T00:00:00Z');
    expect(rankTrending([older, newer]).map((v) => v.videoId)).toEqual(['new', 'old']);
  });

  it('입력 배열을 변형하지 않는다', () => {
    const candidates = [trending('a', 100), trending('b', 300)];
    const snapshot = candidates.map((v) => v.videoId);
    rankTrending(candidates);
    expect(candidates.map((v) => v.videoId)).toEqual(snapshot);
  });
});
