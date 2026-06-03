import type { VideoStat } from '@/types';

// 영문 일반어는 키워드 가치가 낮아 제외한다.
const STOPWORDS = new Set([
  'the',
  'a',
  'an',
  'to',
  'of',
  'and',
  'or',
  'in',
  'on',
  'for',
  'with',
  'my',
  'your',
  'how',
  'what',
  'is',
]);

// 최근 영상들의 제목·태그에서 빈도 기반 핵심 키워드를 뽑는다.
// 외부 I/O 없는 순수 함수.
export function extractKeywords(videos: VideoStat[], max = 3): string[] {
  const counts = new Map<string, number>();

  const bump = (raw: string) => {
    const token = raw.toLowerCase().trim();
    if (token.length < 2 || STOPWORDS.has(token)) return;
    counts.set(token, (counts.get(token) ?? 0) + 1);
  };

  for (const video of videos) {
    for (const word of tokenizeTitle(video.title)) bump(word);
    for (const tag of video.tags ?? []) bump(tag);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, max)
    .map(([token]) => token);
}

function tokenizeTitle(title: string): string[] {
  return title
    .toLowerCase()
    .split(/[^a-z0-9가-힣]+/)
    .filter(Boolean);
}
