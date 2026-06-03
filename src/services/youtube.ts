import { parseHandle } from '@/lib/parse-handle';
import type { TrendingVideo, VideoStat } from '@/types';

// YouTube Data API v3를 fetch로 직접 호출한다 (ADR-005: 별도 클라이언트 라이브러리·래퍼 계층 없음).
const API_BASE = 'https://www.googleapis.com/youtube/v3';

function apiKey(): string {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) {
    throw new Error('YOUTUBE_API_KEY가 설정되지 않았습니다');
  }
  return key;
}

// 공통 GET 헬퍼: 엔드포인트와 쿼리 파라미터로 YouTube API를 호출하고 JSON을 반환한다.
async function ytGet<T>(
  path: string,
  params: Record<string, string>,
): Promise<T> {
  const url = new URL(`${API_BASE}/${path}`);
  url.searchParams.set('key', apiKey());
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`YouTube API 호출 실패 (${res.status}): ${path}`);
  }
  return res.json();
}

interface ListResponse<T> {
  items?: T[];
}

interface ChannelItem {
  id: string;
  snippet?: { title: string };
  contentDetails?: { relatedPlaylists?: { uploads?: string } };
}

interface SearchChannelItem {
  id: { channelId: string };
  snippet: { title: string };
}

interface SearchVideoItem {
  id: { videoId: string };
}

interface PlaylistItem {
  contentDetails?: { videoId: string };
}

interface VideoItem {
  id: string;
  snippet: {
    title: string;
    publishedAt: string;
    channelTitle: string;
    tags?: string[];
  };
  statistics?: { viewCount?: string };
}

// 핸들/URL을 channelId와 채널명으로 해석한다.
// parseHandle 결과가 'channelId'면 그대로 조회, 'handle'이면 forHandle 우선·검색 폴백.
export async function resolveChannel(
  input: string,
): Promise<{ channelId: string; title: string }> {
  const parsed = parseHandle(input);

  if (parsed.kind === 'channelId') {
    const data = await ytGet<ListResponse<ChannelItem>>('channels', {
      part: 'snippet',
      id: parsed.value,
    });
    const item = data.items?.[0];
    if (!item?.snippet) {
      throw new Error(`채널을 찾을 수 없습니다: ${input}`);
    }
    return { channelId: item.id, title: item.snippet.title };
  }

  // forHandle로 정확히 일치하는 채널을 먼저 시도한다.
  const byHandle = await ytGet<ListResponse<ChannelItem>>('channels', {
    part: 'snippet',
    forHandle: parsed.value,
  });
  const handleItem = byHandle.items?.[0];
  if (handleItem?.snippet) {
    return { channelId: handleItem.id, title: handleItem.snippet.title };
  }

  // 못 찾으면 채널 검색으로 폴백한다 (레거시 커스텀 이름 등).
  const search = await ytGet<ListResponse<SearchChannelItem>>('search', {
    part: 'snippet',
    type: 'channel',
    q: parsed.value,
    maxResults: '1',
  });
  const found = search.items?.[0];
  if (!found) {
    throw new Error(`채널을 찾을 수 없습니다: ${input}`);
  }
  return { channelId: found.id.channelId, title: found.snippet.title };
}

// 채널의 최근 업로드 영상을 조회수·태그 포함해 가져온다.
// 업로드 재생목록 → 영상 ID 수집 → videos.list로 통계 보강.
export async function getRecentVideos(
  channelId: string,
  max = 20,
): Promise<VideoStat[]> {
  const channelData = await ytGet<ListResponse<ChannelItem>>('channels', {
    part: 'contentDetails',
    id: channelId,
  });
  const uploads =
    channelData.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;
  if (!uploads) {
    return [];
  }

  const playlist = await ytGet<ListResponse<PlaylistItem>>('playlistItems', {
    part: 'contentDetails',
    playlistId: uploads,
    maxResults: String(max),
  });
  const videoIds = (playlist.items ?? [])
    .map((it) => it.contentDetails?.videoId)
    .filter((id): id is string => Boolean(id));
  if (videoIds.length === 0) {
    return [];
  }

  const videos = await ytGet<ListResponse<VideoItem>>('videos', {
    part: 'statistics,snippet',
    id: videoIds.join(','),
  });
  return (videos.items ?? []).map(toVideoStat);
}

// 키워드로 최근 영상을 검색해 트렌딩 후보를 가져온다 (조회수 포함).
// 정렬·상위 N 컷은 호출부(route)의 lib.rankTrending이 담당하므로 여기서는 후보만 반환한다.
export async function searchTrending(
  keywords: string[],
  opts: { publishedAfterDays?: number; max?: number } = {},
): Promise<TrendingVideo[]> {
  const { publishedAfterDays = 90, max = 10 } = opts;
  const q = keywords.join(' ').trim();
  if (!q) {
    return [];
  }

  const publishedAfter = new Date(
    Date.now() - publishedAfterDays * 24 * 60 * 60 * 1000,
  ).toISOString();

  const search = await ytGet<ListResponse<SearchVideoItem>>('search', {
    part: 'snippet',
    type: 'video',
    q,
    order: 'viewCount',
    publishedAfter,
    maxResults: String(max),
  });
  const videoIds = (search.items ?? [])
    .map((it) => it.id?.videoId)
    .filter((id): id is string => Boolean(id));
  if (videoIds.length === 0) {
    return [];
  }

  const videos = await ytGet<ListResponse<VideoItem>>('videos', {
    part: 'statistics,snippet',
    id: videoIds.join(','),
  });
  return (videos.items ?? []).map(toTrendingVideo);
}

function toVideoStat(item: VideoItem): VideoStat {
  return {
    videoId: item.id,
    title: item.snippet.title,
    viewCount: Number(item.statistics?.viewCount ?? 0),
    publishedAt: item.snippet.publishedAt,
    tags: item.snippet.tags,
  };
}

function toTrendingVideo(item: VideoItem): TrendingVideo {
  return {
    videoId: item.id,
    title: item.snippet.title,
    channelTitle: item.snippet.channelTitle,
    viewCount: Number(item.statistics?.viewCount ?? 0),
    publishedAt: item.snippet.publishedAt,
    url: `https://www.youtube.com/watch?v=${item.id}`,
  };
}
