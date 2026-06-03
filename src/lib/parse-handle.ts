// 다양한 형태의 채널 입력(@핸들, URL, channelId)을 식별자로 정규화한다.
// 외부 I/O 없는 순수 함수.
export function parseHandle(input: string): {
  kind: 'handle' | 'channelId';
  value: string;
} {
  const trimmed = input.trim();
  const looksLikeUrl = /youtube\.com|youtu\.be|\//.test(trimmed);

  if (looksLikeUrl) {
    const path = trimmed
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .replace(/^m\./, '')
      .replace(/^(youtube\.com|youtu\.be)/, '')
      .split(/[?#]/)[0];

    const segments = path.split('/').filter(Boolean);

    // /channel/UC... → channelId
    const channelIdx = segments.indexOf('channel');
    if (channelIdx !== -1 && segments[channelIdx + 1]) {
      return { kind: 'channelId', value: segments[channelIdx + 1] };
    }

    // /c/foo, /user/foo → 레거시 커스텀 핸들
    const legacyIdx = segments.findIndex((s) => s === 'c' || s === 'user');
    if (legacyIdx !== -1 && segments[legacyIdx + 1]) {
      return { kind: 'handle', value: stripAt(segments[legacyIdx + 1]) };
    }

    // /@foo
    const handleSeg = segments.find((s) => s.startsWith('@'));
    if (handleSeg) {
      return { kind: 'handle', value: stripAt(handleSeg) };
    }

    // 그 외 경로는 마지막 세그먼트를 핸들로 간주
    if (segments.length > 0) {
      return { kind: 'handle', value: stripAt(segments[segments.length - 1]) };
    }
  }

  // 순수 토큰: @핸들 / channelId / 일반 이름
  const token = stripAt(trimmed);
  if (!trimmed.startsWith('@') && isChannelId(token)) {
    return { kind: 'channelId', value: token };
  }
  return { kind: 'handle', value: token };
}

function stripAt(s: string): string {
  return s.startsWith('@') ? s.slice(1) : s;
}

function isChannelId(s: string): boolean {
  return /^UC[\w-]{22}$/.test(s);
}
