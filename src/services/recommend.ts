import Anthropic from '@anthropic-ai/sdk';
import type {
  ChannelAnalysis,
  Recommendation,
  TrendingVideo,
  VideoStat,
} from '@/types';

// 추천 생성은 Claude로 분석당 1회만 호출한다 (ADR-003). SDK를 그대로 사용한다 (ADR-005).
const MODEL = 'claude-sonnet-4-6';
const MAX_TOKENS = 1500;

function apiKey(): string {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) {
    throw new Error('ANTHROPIC_API_KEY가 설정되지 않았습니다');
  }
  return key;
}

// 모델이 채워야 하는 부분만 받는다. channelTitle은 입력값을 그대로 쓰므로 생성시키지 않는다.
interface ModelOutput {
  analysis: {
    topics: string[];
    identity: string;
    winningPattern: string;
  };
  recommendations: Recommendation[];
}

export async function generateRecommendations(input: {
  channelTitle: string;
  recentVideos: VideoStat[];
  trending: TrendingVideo[];
}): Promise<{ analysis: ChannelAnalysis; recommendations: Recommendation[] }> {
  const client = new Anthropic({ apiKey: apiKey() });

  const recentList = input.recentVideos
    .map((v) => `- ${v.title} (조회수 ${v.viewCount})`)
    .join('\n');
  const trendingList = input.trending
    .map((v) => `- [${v.videoId}] ${v.title} (조회수 ${v.viewCount})`)
    .join('\n');

  const prompt = `너는 YouTube 콘텐츠 전략가다. 아래 채널 데이터를 보고, 이 채널이 다음에 만들면 좋을 콘텐츠를 추천하라.

[채널명]
${input.channelTitle}

[최근 영상 (제목·조회수)]
${recentList || '(없음)'}

[같은 주제의 트렌딩 영상 (videoId·제목·조회수)]
${trendingList || '(없음)'}

아래 JSON 스키마로만 응답하라. 설명·마크다운·코드블록 없이 JSON 객체 하나만 출력하라. 모든 값은 한국어로 작성하라.

{
  "analysis": {
    "topics": ["채널 핵심 주제 2~4개"],
    "identity": "채널 정체성 한두 문장",
    "winningPattern": "조회수가 잘 나온 영상들의 공통 패턴 한두 문장"
  },
  "recommendations": [
    {
      "title": "다음 영상 제목안",
      "type": "콘텐츠 유형 (예: 리스트형, 튜토리얼, 리뷰)",
      "reason": "왜 이 아이디어인지 한 줄로 간단히",
      "referenceVideoId": "근거로 삼은 트렌딩 영상의 videoId (위 목록 중 하나)"
    }
  ]
}

recommendations는 3~5개를 만들어라. 각 reason은 장황한 분석이 아니라 한 줄로 간결하게 쓴다. referenceVideoId는 반드시 위 트렌딩 목록의 videoId 중에서 고른다.`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: MAX_TOKENS,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = message.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('');

  const parsed = parseModelOutput(text);

  const analysis: ChannelAnalysis = {
    channelTitle: input.channelTitle,
    topics: parsed.analysis.topics,
    identity: parsed.analysis.identity,
    winningPattern: parsed.analysis.winningPattern,
  };

  return { analysis, recommendations: parsed.recommendations };
}

// 코드블록(```json) 감싸기 정도만 벗겨내고 JSON.parse 한다. 과한 복구는 하지 않는다.
function parseModelOutput(text: string): ModelOutput {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/, '')
    .replace(/\s*```$/, '')
    .trim();
  return JSON.parse(cleaned) as ModelOutput;
}
