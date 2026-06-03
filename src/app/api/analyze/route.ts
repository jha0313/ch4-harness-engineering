import { extractKeywords } from '@/lib/keywords';
import { rankTrending } from '@/lib/rank-trending';
import { generateRecommendations } from '@/services/recommend';
import {
  getRecentVideos,
  resolveChannel,
  searchTrending,
} from '@/services/youtube';
import type { AnalyzeResult } from '@/types';

// process.env 기반 키 접근과 SDK 호환을 위해 Node 런타임에 고정한다 (Edge 금지).
export const runtime = 'nodejs';

// POST /api/analyze — ARCHITECTURE.md 데이터 흐름을 한 라우트에 조립한다 (ADR-002: 엔드포인트 1개).
// 외부 API 호출(YouTube·Claude)은 이 서버 라우트 안에서만 일어난다.
export async function POST(req: Request): Promise<Response> {
  const body = await req.json().catch(() => ({}));
  const handle = typeof body?.handle === 'string' ? body.handle.trim() : '';
  if (!handle) {
    return Response.json({ error: '채널 핸들을 입력해주세요' }, { status: 400 });
  }

  try {
    const { channelId, title } = await resolveChannel(handle);
    const recentVideos = await getRecentVideos(channelId);

    const keywords = extractKeywords(recentVideos);
    const candidates = await searchTrending(keywords);
    const trending = rankTrending(candidates, 5);

    const { analysis, recommendations } = await generateRecommendations({
      channelTitle: title,
      recentVideos,
      trending,
    });

    const result: AnalyzeResult = { analysis, trending, recommendations };
    return Response.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : '알 수 없는 오류';

    // 키 미설정 → 500
    if (message.includes('설정되지 않았습니다')) {
      return Response.json(
        { error: '환경 변수가 설정되지 않았습니다' },
        { status: 500 },
      );
    }
    // 채널 없음 → 404
    if (message.includes('채널을 찾을 수 없습니다')) {
      return Response.json({ error: '채널을 찾을 수 없습니다' }, { status: 404 });
    }
    // 그 외 외부 API 호출 실패 → 502 (원인 메시지 전달)
    return Response.json({ error: message }, { status: 502 });
  }
}
