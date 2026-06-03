import { describe, it, expect } from 'vitest';
import { extractKeywords } from './keywords';
import type { VideoStat } from '@/types';

function video(partial: Partial<VideoStat> & { videoId: string }): VideoStat {
  return {
    title: '',
    viewCount: 0,
    publishedAt: '2024-01-01T00:00:00Z',
    ...partial,
  };
}

describe('extractKeywords', () => {
  it('빈 배열은 빈 키워드를 반환한다', () => {
    expect(extractKeywords([])).toEqual([]);
  });

  it('제목·태그를 합산해 빈도 높은 순으로 키워드를 뽑는다 (기본 max 3)', () => {
    const videos: VideoStat[] = [
      video({ videoId: '1', title: 'Pasta recipe', tags: ['cooking', 'pasta'] }),
      video({ videoId: '2', title: 'Cooking tips', tags: ['cooking', 'tips'] }),
      video({ videoId: '3', title: 'Best pasta', tags: ['cooking', 'pasta'] }),
    ];
    // cooking=4, pasta=4 (동점→알파벳), tips=2
    expect(extractKeywords(videos)).toEqual(['cooking', 'pasta', 'tips']);
  });

  it('max 인자로 반환 개수를 제한한다', () => {
    const videos: VideoStat[] = [
      video({ videoId: '1', title: 'Pasta recipe', tags: ['cooking', 'pasta'] }),
      video({ videoId: '2', title: 'Cooking tips', tags: ['cooking', 'tips'] }),
      video({ videoId: '3', title: 'Best pasta', tags: ['cooking', 'pasta'] }),
    ];
    expect(extractKeywords(videos, 2)).toEqual(['cooking', 'pasta']);
  });

  it('한 영상 내 중복 태그도 빈도에 합산한다', () => {
    const videos: VideoStat[] = [
      video({ videoId: '1', tags: ['vlog', 'vlog', 'food'] }),
    ];
    expect(extractKeywords(videos, 2)).toEqual(['vlog', 'food']);
  });

  it('태그가 없는 영상도 제목만으로 처리한다', () => {
    const videos: VideoStat[] = [video({ videoId: '1', title: 'travel travel food' })];
    expect(extractKeywords(videos, 2)).toEqual(['travel', 'food']);
  });
});
